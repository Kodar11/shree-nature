import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { COMPLETE_KIT, ORDER_LIMITS } from "@/data/products";
import { PricingError, cartSchema, priceCart, type CartLine } from "@/lib/pricing";
import { canTransition, nextPaymentStatus, allowedAdminTransitions } from "@/lib/orders/status";
import { verifyCheckoutSignature, verifyWebhookSignature } from "@/lib/payments/signature";

const line = (over: Partial<CartLine> = {}): CartLine => ({
  id: "l1",
  productId: COMPLETE_KIT.productId,
  nakshatraSlug: "rohini",
  quantity: 1,
  ...over,
});

describe("pricing", () => {
  it("prices from server data in integer paise", () => {
    const r = priceCart([line({ quantity: 2 })]);
    expect(r.subtotalPaise).toBe(COMPLETE_KIT.placeholderPricePaise * 2);
    expect(Number.isInteger(r.totalPaise)).toBe(true);
    expect(r.lines[0].treeName.en).toContain("Jamun");
  });

  it("totals a family order with different trees", () => {
    const family = [
      line({ id: "a", nakshatraSlug: "ashwini", recipientName: "Aai" }),
      line({ id: "b", nakshatraSlug: "pushya", recipientName: "Baba" }),
      line({ id: "c", nakshatraSlug: "revati" }),
      line({ id: "d", nakshatraSlug: "pushya", quantity: 2 }),
    ];
    const r = priceCart(cartSchema.parse(family));
    expect(r.totalKits).toBe(5);
    expect(r.subtotalPaise).toBe(5 * COMPLETE_KIT.placeholderPricePaise);
    expect(r.lines.map((l) => l.nakshatraNumber)).toEqual([1, 8, 27, 8]);
    expect(r.lines[0].recipientName).toBe("Aai");
    expect(r.lines[2].recipientName).toBeNull();
  });

  it("rejects unknown products and Nakshatras", () => {
    expect(() => priceCart([line({ productId: "nope" })])).toThrow(PricingError);
    expect(() => priceCart([line({ nakshatraSlug: "pluto" })])).toThrow(PricingError);
  });

  it("enforces order limits", () => {
    expect(cartSchema.safeParse([]).success).toBe(false);
    expect(cartSchema.safeParse([line({ quantity: ORDER_LIMITS.maxQuantityPerLine + 1 })]).success).toBe(false);
    const many = Array.from({ length: 6 }, (_, i) => line({ id: `x${i}`, quantity: 10 }));
    expect(cartSchema.safeParse(many).success).toBe(false); // 60 kits > 50
  });

  it("rejects markup in recipient names", () => {
    expect(cartSchema.safeParse([line({ recipientName: "<script>" })]).success).toBe(false);
    expect(cartSchema.safeParse([line({ recipientName: "आई" })]).success).toBe(true);
  });

  it("ignores any client-sent price field", () => {
    const tampered = { ...line(), unitPricePaise: 1 } as CartLine;
    const parsed = cartSchema.parse([tampered]);
    expect(priceCart(parsed).subtotalPaise).toBe(COMPLETE_KIT.placeholderPricePaise);
  });
});

describe("order state machine", () => {
  it("allows the normal fulfilment path", () => {
    expect(canTransition("NEW", "AWAITING_PAYMENT", "system")).toBe(true);
    expect(canTransition("AWAITING_PAYMENT", "PAID", "system")).toBe(true);
    expect(canTransition("PAID", "PROCESSING", "admin")).toBe(true);
    expect(canTransition("PROCESSING", "DISPATCHED", "admin")).toBe(true);
    expect(canTransition("DISPATCHED", "DELIVERED", "admin")).toBe(true);
  });

  it("never lets an admin mark an order paid", () => {
    expect(canTransition("AWAITING_PAYMENT", "PAID", "admin")).toBe(false);
    expect(allowedAdminTransitions("AWAITING_PAYMENT")).toEqual(["CANCELLED"]);
  });

  it("blocks invalid jumps", () => {
    expect(canTransition("NEW", "DISPATCHED", "admin")).toBe(false);
    expect(canTransition("DELIVERED", "PROCESSING", "admin")).toBe(false);
    expect(canTransition("REFUNDED", "PAID", "system")).toBe(false);
  });

  it("never downgrades a captured payment", () => {
    expect(nextPaymentStatus("CAPTURED", "FAILED")).toBe("CAPTURED");
    expect(nextPaymentStatus("CAPTURED", "AUTHORIZED")).toBe("CAPTURED");
    expect(nextPaymentStatus("CREATED", "CAPTURED")).toBe("CAPTURED");
    expect(nextPaymentStatus("CREATED", "FAILED")).toBe("FAILED");
    expect(nextPaymentStatus("FAILED", "CAPTURED")).toBe("CAPTURED");
    expect(nextPaymentStatus("CAPTURED", "REFUNDED")).toBe("REFUNDED");
  });
});

describe("Razorpay signatures", () => {
  const secret = "test_secret_abc";

  it("verifies a checkout signature", () => {
    const sig = createHmac("sha256", secret).update("order_1|pay_1").digest("hex");
    expect(verifyCheckoutSignature({ orderId: "order_1", paymentId: "pay_1", signature: sig, keySecret: secret })).toBe(true);
    expect(verifyCheckoutSignature({ orderId: "order_1", paymentId: "pay_2", signature: sig, keySecret: secret })).toBe(false);
    expect(verifyCheckoutSignature({ orderId: "order_1", paymentId: "pay_1", signature: "00", keySecret: secret })).toBe(false);
  });

  it("verifies a webhook against the raw body", () => {
    const body = '{"event":"payment.captured","payload":{}}';
    const sig = createHmac("sha256", secret).update(body).digest("hex");
    expect(verifyWebhookSignature({ rawBody: body, signature: sig, webhookSecret: secret })).toBe(true);
    // Re-serialised JSON with different spacing must fail.
    expect(verifyWebhookSignature({ rawBody: JSON.stringify(JSON.parse(body), null, 1), signature: sig, webhookSecret: secret })).toBe(false);
    expect(verifyWebhookSignature({ rawBody: body, signature: null, webhookSecret: secret })).toBe(false);
  });
});
