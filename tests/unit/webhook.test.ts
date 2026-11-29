/**
 * Webhook & payment-verification logic against an in-memory fake of the
 * Prisma methods the service uses. No network, no database.
 */
import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({ db: () => { throw new Error("real db not used in unit tests"); } }));
vi.mock("@/lib/email/send", () => ({ sendOrderEmail: vi.fn() }));
vi.mock("@/lib/payments/gateway", async (orig) => ({ ...(await orig<typeof import("@/lib/payments/gateway")>()), razorpayGateway: () => { throw new Error("not used"); } }));

import { applyGatewayPayment, handleRazorpayWebhook, verifyCheckoutPayment, type CheckoutDeps } from "@/lib/services/checkout";
import type { GatewayPayment, PaymentGateway } from "@/lib/payments/gateway";

type Row = Record<string, unknown>;

function fakeDb() {
  const order: Row = { id: "o1", orderNumber: "SN-26-TEST01", publicToken: "tok_abcdefghijklmnopqrstu", status: "AWAITING_PAYMENT", paymentStatus: "CREATED" };
  const payment: Row = { id: "p1", orderId: "o1", gatewayOrderId: "order_X", gatewayPaymentId: null, amountPaise: 299800, currency: "INR", status: "CREATED", signatureVerified: false, method: null, errorCode: null, errorDescription: null, capturedAt: null };
  const events = new Map<string, Row>();
  const activities: string[] = [];

  const api = {
    orderRow: order,
    paymentRow: payment,
    events,
    activities,
    payment: {
      findUnique: async ({ where }: { where: { gatewayOrderId: string } }) => (where.gatewayOrderId === payment.gatewayOrderId ? { ...payment, order: { ...order } } : null),
      update: async ({ data }: { data: Row }) => Object.assign(payment, data),
    },
    order: {
      update: async ({ data }: { data: Row }) => Object.assign(order, data),
      updateMany: async ({ where, data }: { where: { status: { in: string[] } }; data: Row }) => {
        if (where.status.in.includes(order.status as string)) {
          Object.assign(order, data);
          return { count: 1 };
        }
        return { count: 0 };
      },
    },
    orderActivity: { create: async ({ data }: { data: { message: string } }) => activities.push(data.message) },
    webhookEvent: {
      create: async ({ data }: { data: Row }) => {
        if (events.has(data.eventId as string)) throw Object.assign(new Error("Unique constraint"), { code: "P2002" });
        events.set(data.eventId as string, { ...data });
      },
      update: async ({ where, data }: { where: { eventId: string }; data: Row }) => Object.assign(events.get(where.eventId)!, data),
      delete: async ({ where }: { where: { eventId: string } }) => events.delete(where.eventId),
    },
    $transaction: async (arg: unknown) => (typeof arg === "function" ? (arg as (tx: unknown) => unknown)(api) : Promise.all(arg as Promise<unknown>[])),
  };
  return api;
}

const captured = (over: Partial<GatewayPayment> = {}): GatewayPayment => ({ id: "pay_1", order_id: "order_X", amount: 299800, currency: "INR", status: "captured", method: "upi", ...over });
const SECRET = "whsec_test_123456";

function signedWebhook(event: string, entity: GatewayPayment) {
  const rawBody = JSON.stringify({ event, payload: { payment: { entity } } });
  return { rawBody, signature: createHmac("sha256", SECRET).update(rawBody).digest("hex") };
}

let db: ReturnType<typeof fakeDb>;
let sendEmail: ReturnType<typeof vi.fn<CheckoutDeps["sendEmail"]>>;
beforeEach(() => {
  db = fakeDb();
  sendEmail = vi.fn<CheckoutDeps["sendEmail"]>(async () => undefined);
});
const deps = () => ({ db: db as unknown as CheckoutDeps["db"], sendEmail });

describe("applyGatewayPayment", () => {
  it("marks the order PAID exactly once, even if applied twice", async () => {
    const a = await applyGatewayPayment(captured(), { signatureVerified: true, source: "checkout" }, deps());
    const b = await applyGatewayPayment(captured(), { signatureVerified: false, source: "webhook" }, deps());
    expect(a.becamePaid).toBe(true);
    expect(b.becamePaid).toBe(false);
    expect(db.orderRow.status).toBe("PAID");
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(sendEmail).toHaveBeenCalledWith("o1", "payment_confirmed");
  });

  it("rejects an amount mismatch and does not mark paid", async () => {
    await expect(applyGatewayPayment(captured({ amount: 100 }), { signatureVerified: true, source: "checkout" }, deps())).rejects.toThrow(/amount/i);
    expect(db.orderRow.status).toBe("AWAITING_PAYMENT");
  });

  it("records a failure without marking the order paid", async () => {
    const r = await applyGatewayPayment(captured({ status: "failed", error_code: "BAD_REQUEST_ERROR", error_description: "Card declined" }), { signatureVerified: false, source: "webhook" }, deps());
    expect(r.paymentStatus).toBe("FAILED");
    expect(db.orderRow.status).toBe("AWAITING_PAYMENT");
    expect(db.paymentRow.errorDescription).toBe("Card declined");
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("does not let a late failure overwrite a capture", async () => {
    await applyGatewayPayment(captured(), { signatureVerified: true, source: "checkout" }, deps());
    const r = await applyGatewayPayment(captured({ status: "failed" }), { signatureVerified: false, source: "webhook" }, deps());
    expect(r.paymentStatus).toBe("CAPTURED");
    expect(db.orderRow.status).toBe("PAID");
  });
});

describe("handleRazorpayWebhook", () => {
  it("rejects a forged signature", async () => {
    const { rawBody } = signedWebhook("payment.captured", captured());
    const r = await handleRazorpayWebhook({ rawBody, signature: "deadbeef", eventId: "evt_1", webhookSecret: SECRET }, deps());
    expect(r.httpStatus).toBe(400);
    expect(db.orderRow.status).toBe("AWAITING_PAYMENT");
  });

  it("processes a valid event and acknowledges duplicates without reprocessing", async () => {
    const { rawBody, signature } = signedWebhook("payment.captured", captured());
    const first = await handleRazorpayWebhook({ rawBody, signature, eventId: "evt_1", webhookSecret: SECRET }, deps());
    const second = await handleRazorpayWebhook({ rawBody, signature, eventId: "evt_1", webhookSecret: SECRET }, deps());
    expect(first).toEqual({ httpStatus: 200, outcome: "processed" });
    expect(second).toEqual({ httpStatus: 200, outcome: "duplicate" });
    expect(db.orderRow.status).toBe("PAID");
    expect(sendEmail).toHaveBeenCalledTimes(1);
  });

  it("acknowledges events for unknown orders", async () => {
    const { rawBody, signature } = signedWebhook("payment.captured", captured({ order_id: "order_OTHER" }));
    const r = await handleRazorpayWebhook({ rawBody, signature, eventId: "evt_2", webhookSecret: SECRET }, deps());
    expect(r).toEqual({ httpStatus: 200, outcome: "order_not_found" });
  });

  it("ignores unrelated event types", async () => {
    const rawBody = JSON.stringify({ event: "refund.created", payload: {} });
    const signature = createHmac("sha256", SECRET).update(rawBody).digest("hex");
    const r = await handleRazorpayWebhook({ rawBody, signature, eventId: "evt_3", webhookSecret: SECRET }, deps());
    expect(r.outcome).toBe("ignored");
  });
});

describe("verifyCheckoutPayment", () => {
  const KEY_SECRET = "rzp_secret_abcdef";
  const gateway = (payment: GatewayPayment): PaymentGateway => ({
    mode: "test",
    keyId: "rzp_test_x",
    keySecret: KEY_SECRET,
    createOrder: vi.fn(),
    fetchPayment: vi.fn(async () => payment),
    capturePayment: vi.fn(async () => ({ ...payment, status: "captured" as const })),
  });
  const sig = createHmac("sha256", KEY_SECRET).update("order_X|pay_1").digest("hex");

  it("refuses an invalid browser signature (no false paid order)", async () => {
    await expect(
      verifyCheckoutPayment({ orderNumber: "SN-26-TEST01", razorpayOrderId: "order_X", razorpayPaymentId: "pay_1", razorpaySignature: "0".repeat(64) }, { ...deps(), gateway: gateway(captured()) }),
    ).rejects.toThrow(/signature/i);
    expect(db.orderRow.status).toBe("AWAITING_PAYMENT");
  });

  it("trusts the gateway's payment state, capturing an authorized payment", async () => {
    const g = gateway(captured({ status: "authorized" }));
    const r = await verifyCheckoutPayment({ orderNumber: "SN-26-TEST01", razorpayOrderId: "order_X", razorpayPaymentId: "pay_1", razorpaySignature: sig }, { ...deps(), gateway: g });
    expect(g.capturePayment).toHaveBeenCalledWith("pay_1", 299800);
    expect(r.paymentStatus).toBe("CAPTURED");
    expect(db.orderRow.status).toBe("PAID");
    expect(db.paymentRow.signatureVerified).toBe(true);
  });

  it("does not mark paid when the gateway says the payment failed", async () => {
    const r = await verifyCheckoutPayment({ orderNumber: "SN-26-TEST01", razorpayOrderId: "order_X", razorpayPaymentId: "pay_1", razorpaySignature: sig }, { ...deps(), gateway: gateway(captured({ status: "failed" })) });
    expect(r.paymentStatus).toBe("FAILED");
    expect(db.orderRow.status).toBe("AWAITING_PAYMENT");
  });

  it("rejects a mismatched order number (IDOR guard)", async () => {
    await expect(
      verifyCheckoutPayment({ orderNumber: "SN-26-OTHER1", razorpayOrderId: "order_X", razorpayPaymentId: "pay_1", razorpaySignature: sig }, { ...deps(), gateway: gateway(captured()) }),
    ).rejects.toThrow(/not found/i);
  });
});
