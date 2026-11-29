import { createHmac, timingSafeEqual } from "node:crypto";

function safeEqualHex(expected: string, received: string): boolean {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Verify the signature Razorpay Checkout returns to the browser:
 * HMAC_SHA256(order_id + "|" + payment_id, key_secret).
 */
export function verifyCheckoutSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  keySecret: string;
}): boolean {
  if (!params.orderId || !params.paymentId || !params.signature || !params.keySecret) return false;
  const expected = createHmac("sha256", params.keySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");
  return safeEqualHex(expected, params.signature);
}

/**
 * Verify a webhook: HMAC_SHA256(raw request body, webhook_secret) must equal
 * the `X-Razorpay-Signature` header. The RAW body must be used — re-serialised
 * JSON will not match.
 */
export function verifyWebhookSignature(params: {
  rawBody: string;
  signature: string | null;
  webhookSecret: string;
}): boolean {
  if (!params.signature || !params.webhookSecret) return false;
  const expected = createHmac("sha256", params.webhookSecret).update(params.rawBody).digest("hex");
  return safeEqualHex(expected, params.signature);
}
