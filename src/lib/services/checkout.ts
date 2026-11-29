import "server-only";
import { randomBytes } from "node:crypto";
import { db as defaultDb, type Db } from "@/lib/db";
import { priceCart } from "@/lib/pricing";
import { razorpayGateway, mapGatewayStatus, type GatewayPayment, type PaymentGateway } from "@/lib/payments/gateway";
import { verifyCheckoutSignature, verifyWebhookSignature } from "@/lib/payments/signature";
import { nextPaymentStatus, type PaymentStatus } from "@/lib/orders/status";
import { sendOrderEmail } from "@/lib/email/send";
import type { CheckoutInput } from "@/lib/validation/checkout";
import type { OrderEmailTemplate } from "@/emails/order-email";

export interface CheckoutDeps {
  db: Db;
  gateway: PaymentGateway;
  sendEmail: (orderId: string, template: OrderEmailTemplate) => Promise<unknown>;
}

function defaultDeps(): CheckoutDeps {
  return { db: defaultDb(), gateway: razorpayGateway(), sendEmail: sendOrderEmail };
}

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O/1/I

export function generateOrderNumber(now = new Date()): string {
  const bytes = randomBytes(6);
  const suffix = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `SN-${String(now.getUTCFullYear()).slice(-2)}-${suffix}`;
}

export class CheckoutError extends Error {
  constructor(
    public readonly code: "order_not_found" | "signature_invalid" | "amount_mismatch" | "payment_not_successful" | "gateway_error",
    message: string,
  ) {
    super(message);
  }
}

/**
 * Steps 2–4 of the payment flow: validate & price on the server, persist the
 * order (NEW), create a Razorpay order, then record the Payment and move the
 * order to AWAITING_PAYMENT.
 */
export async function createCheckout(input: CheckoutInput, deps: CheckoutDeps = defaultDeps()) {
  const priced = priceCart(input.cart);
  const mode = deps.gateway.mode === "live" ? "LIVE" : "TEST";
  const orderNumber = generateOrderNumber();
  const publicToken = randomBytes(24).toString("base64url");

  const order = await deps.db.order.create({
    data: {
      orderNumber,
      publicToken,
      mode,
      status: "NEW",
      customerName: input.customer.fullName,
      email: input.customer.email,
      phone: input.customer.phone,
      addressLine1: input.address.addressLine1,
      addressLine2: input.address.addressLine2 || null,
      locality: input.address.locality,
      district: input.address.district || null,
      city: input.address.city,
      state: input.address.state,
      pinCode: input.address.pinCode,
      country: "IN",
      subtotalPaise: priced.subtotalPaise,
      deliveryPaise: priced.deliveryPaise,
      totalPaise: priced.totalPaise,
      locale: input.locale,
      termsAcceptedAt: new Date(),
      items: {
        create: priced.lines.map((l) => ({
          productId: l.product.productId,
          sku: l.product.sku,
          productName: l.product.name.en,
          nakshatraSlug: l.nakshatraSlug,
          nakshatraNumber: l.nakshatraNumber,
          nakshatraName: l.nakshatraName.en,
          nakshatraNameMr: l.nakshatraName.mr,
          treeName: l.treeName.en,
          treeNameMr: l.treeName.mr,
          botanicalName: l.botanicalName,
          recipientName: l.recipientName,
          quantity: l.quantity,
          unitPricePaise: l.unitPricePaise,
          lineTotalPaise: l.lineTotalPaise,
        })),
      },
      activities: { create: { kind: "NOTE", message: `Order created (${priced.totalKits} kit(s), ${mode} mode)` } },
    },
  });

  let gatewayOrder: { id: string; amount: number; currency: string };
  try {
    gatewayOrder = await deps.gateway.createOrder({
      amountPaise: priced.totalPaise,
      receipt: orderNumber,
      notes: { orderNumber },
    });
  } catch (e) {
    await deps.db.orderActivity.create({
      data: { orderId: order.id, kind: "PAYMENT", message: `Gateway order creation failed: ${e instanceof Error ? e.message : "unknown"}` },
    });
    throw new CheckoutError("gateway_error", "Could not start payment");
  }
  if (gatewayOrder.amount !== priced.totalPaise) throw new CheckoutError("amount_mismatch", "Gateway amount mismatch");

  await deps.db.$transaction([
    deps.db.payment.create({
      data: { orderId: order.id, mode, gatewayOrderId: gatewayOrder.id, amountPaise: priced.totalPaise, status: "CREATED" },
    }),
    deps.db.order.update({ where: { id: order.id }, data: { status: "AWAITING_PAYMENT" } }),
    deps.db.orderActivity.create({ data: { orderId: order.id, kind: "PAYMENT", message: `Razorpay order ${gatewayOrder.id} created` } }),
  ]);

  // No email yet: the customer's confirmation ("payment_confirmed") is sent
  // once the payment is verified, so abandoned checkouts never get mail.

  return {
    orderNumber,
    publicToken,
    razorpayOrderId: gatewayOrder.id,
    amountPaise: priced.totalPaise,
    currency: "INR" as const,
    keyId: deps.gateway.keyId,
    mode: deps.gateway.mode,
    prefill: { name: input.customer.fullName, email: input.customer.email, contact: input.customer.phone },
  };
}

/**
 * Apply an authoritative gateway payment to our records. Shared by the
 * browser verification route and the webhook. Idempotent: the PAID transition
 * is a conditional update, so concurrent or repeated calls mark the order
 * paid — and send the confirmation email — exactly once.
 */
export async function applyGatewayPayment(
  gatewayPayment: GatewayPayment,
  opts: { signatureVerified: boolean; source: "checkout" | "webhook" },
  deps: Pick<CheckoutDeps, "db" | "sendEmail">,
): Promise<{ orderId: string; paymentStatus: PaymentStatus; becamePaid: boolean }> {
  const payment = await deps.db.payment.findUnique({ where: { gatewayOrderId: gatewayPayment.order_id }, include: { order: true } });
  if (!payment) throw new CheckoutError("order_not_found", "Unknown gateway order");
  if (gatewayPayment.amount !== payment.amountPaise || gatewayPayment.currency !== payment.currency) {
    await deps.db.orderActivity.create({
      data: { orderId: payment.orderId, kind: "PAYMENT", message: `Amount mismatch on ${gatewayPayment.id} (${gatewayPayment.amount} vs ${payment.amountPaise})` },
    });
    throw new CheckoutError("amount_mismatch", "Payment amount does not match order");
  }

  const incoming = mapGatewayStatus(gatewayPayment.status);
  const status = nextPaymentStatus(payment.status, incoming);

  const result = await deps.db.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status,
        gatewayPaymentId: payment.gatewayPaymentId ?? gatewayPayment.id,
        signatureVerified: payment.signatureVerified || opts.signatureVerified,
        method: gatewayPayment.method ?? payment.method,
        errorCode: incoming === "FAILED" ? gatewayPayment.error_code ?? null : payment.errorCode,
        errorDescription: incoming === "FAILED" ? gatewayPayment.error_description ?? null : payment.errorDescription,
        capturedAt: status === "CAPTURED" && !payment.capturedAt ? new Date() : payment.capturedAt,
      },
    });
    await tx.order.update({ where: { id: payment.orderId }, data: { paymentStatus: status } });

    let becamePaid = false;
    if (status === "CAPTURED") {
      const updated = await tx.order.updateMany({
        where: { id: payment.orderId, status: { in: ["NEW", "AWAITING_PAYMENT"] } },
        data: { status: "PAID" },
      });
      becamePaid = updated.count === 1;
    }
    await tx.orderActivity.create({
      data: {
        orderId: payment.orderId,
        kind: "PAYMENT",
        message: `Payment ${gatewayPayment.id} ${incoming.toLowerCase()} via ${opts.source}${opts.signatureVerified ? " (signature verified)" : ""}${becamePaid ? " → order PAID" : ""}`,
      },
    });
    return { becamePaid };
  });

  if (result.becamePaid) await deps.sendEmail(payment.orderId, "payment_confirmed");
  return { orderId: payment.orderId, paymentStatus: status, becamePaid: result.becamePaid };
}

/** Step 7: verify the Checkout callback, then confirm with the Razorpay API. */
export async function verifyCheckoutPayment(
  params: { orderNumber: string; razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string },
  deps: CheckoutDeps = defaultDeps(),
) {
  const payment = await deps.db.payment.findUnique({ where: { gatewayOrderId: params.razorpayOrderId }, include: { order: true } });
  if (!payment || payment.order.orderNumber !== params.orderNumber) throw new CheckoutError("order_not_found", "Order not found");

  const valid = verifyCheckoutSignature({
    orderId: params.razorpayOrderId,
    paymentId: params.razorpayPaymentId,
    signature: params.razorpaySignature,
    keySecret: deps.gateway.keySecret,
  });
  if (!valid) {
    await deps.db.orderActivity.create({ data: { orderId: payment.orderId, kind: "PAYMENT", message: `Invalid checkout signature for ${params.razorpayPaymentId}` } });
    throw new CheckoutError("signature_invalid", "Payment signature could not be verified");
  }

  // Don't trust the browser: ask Razorpay for the payment's real state.
  let gatewayPayment = await deps.gateway.fetchPayment(params.razorpayPaymentId);
  if (gatewayPayment.order_id !== params.razorpayOrderId) throw new CheckoutError("signature_invalid", "Payment does not belong to this order");
  if (gatewayPayment.status === "authorized") {
    // Auto-capture may be disabled on the Razorpay account; capture explicitly.
    gatewayPayment = await deps.gateway.capturePayment(gatewayPayment.id, payment.amountPaise);
  }
  const outcome = await applyGatewayPayment(gatewayPayment, { signatureVerified: true, source: "checkout" }, deps);
  return { ...outcome, publicToken: payment.order.publicToken };
}

/** The browser reported a failure. Record it only as confirmed by the gateway. */
export async function recordCheckoutFailure(
  params: { orderNumber: string; razorpayOrderId: string; razorpayPaymentId?: string },
  deps: CheckoutDeps = defaultDeps(),
) {
  const payment = await deps.db.payment.findUnique({ where: { gatewayOrderId: params.razorpayOrderId }, include: { order: true } });
  if (!payment || payment.order.orderNumber !== params.orderNumber) throw new CheckoutError("order_not_found", "Order not found");
  if (!params.razorpayPaymentId) {
    await deps.db.orderActivity.create({ data: { orderId: payment.orderId, kind: "PAYMENT", message: "Checkout closed by customer without payment" } });
    return { paymentStatus: payment.status };
  }
  const gatewayPayment = await deps.gateway.fetchPayment(params.razorpayPaymentId);
  if (gatewayPayment.order_id !== params.razorpayOrderId) throw new CheckoutError("order_not_found", "Payment does not belong to this order");
  const outcome = await applyGatewayPayment(gatewayPayment, { signatureVerified: false, source: "checkout" }, deps);
  return { paymentStatus: outcome.paymentStatus };
}

interface RazorpayWebhookBody {
  event: string;
  payload?: {
    payment?: { entity?: GatewayPayment };
    order?: { entity?: { id: string } };
  };
}

/**
 * Step 8: webhook. Signature is checked against the RAW body; the event id
 * (X-Razorpay-Event-Id) is stored with a unique constraint so a redelivered
 * event is acknowledged without being processed twice.
 */
export async function handleRazorpayWebhook(
  params: { rawBody: string; signature: string | null; eventId: string | null; webhookSecret: string },
  deps: Pick<CheckoutDeps, "db" | "sendEmail"> = { db: defaultDb(), sendEmail: sendOrderEmail },
): Promise<{ httpStatus: number; outcome: string }> {
  const signatureValid = verifyWebhookSignature({ rawBody: params.rawBody, signature: params.signature, webhookSecret: params.webhookSecret });
  if (!signatureValid) return { httpStatus: 400, outcome: "invalid_signature" };

  let body: RazorpayWebhookBody;
  try {
    body = JSON.parse(params.rawBody) as RazorpayWebhookBody;
  } catch {
    return { httpStatus: 400, outcome: "invalid_json" };
  }
  const paymentEntity = body.payload?.payment?.entity;
  const eventId = params.eventId ?? `${body.event}:${paymentEntity?.id ?? body.payload?.order?.entity?.id ?? "unknown"}`;

  try {
    await deps.db.webhookEvent.create({
      data: {
        eventId,
        eventType: body.event,
        gatewayOrderId: paymentEntity?.order_id ?? body.payload?.order?.entity?.id ?? null,
        gatewayPaymentId: paymentEntity?.id ?? null,
        signatureValid: true,
      },
    });
  } catch (e) {
    if (e && typeof e === "object" && "code" in e && (e as { code: string }).code === "P2002") {
      return { httpStatus: 200, outcome: "duplicate" };
    }
    throw e;
  }

  const handled = ["payment.authorized", "payment.captured", "payment.failed", "order.paid"];
  if (!handled.includes(body.event) || !paymentEntity) {
    await deps.db.webhookEvent.update({ where: { eventId }, data: { processed: true, processedAt: new Date(), processingNote: "ignored" } });
    return { httpStatus: 200, outcome: "ignored" };
  }

  try {
    const outcome = await applyGatewayPayment(paymentEntity, { signatureVerified: false, source: "webhook" }, deps);
    await deps.db.webhookEvent.update({
      where: { eventId },
      data: { processed: true, processedAt: new Date(), processingNote: `${outcome.paymentStatus}${outcome.becamePaid ? " → PAID" : ""}` },
    });
    return { httpStatus: 200, outcome: "processed" };
  } catch (e) {
    const note = e instanceof Error ? e.message : "error";
    // Permanent problems (unknown order — e.g. another app on the same Razorpay
    // account — or an amount mismatch, already logged on the order): acknowledge.
    if (e instanceof CheckoutError) {
      await deps.db.webhookEvent.update({ where: { eventId }, data: { processed: true, processedAt: new Date(), processingNote: note.slice(0, 300) } });
      return { httpStatus: 200, outcome: e.code };
    }
    // Transient failure: forget the event so Razorpay's retry is processed afresh.
    await deps.db.webhookEvent.delete({ where: { eventId } });
    return { httpStatus: 500, outcome: "error" };
  }
}
