import { errorResponse, json } from "@/lib/http";
import { webhookEnv } from "@/lib/env.server";
import { handleRazorpayWebhook } from "@/lib/services/checkout";

/**
 * Razorpay webhook. Configure in the Razorpay dashboard (TEST mode) with
 * events: payment.authorized, payment.captured, payment.failed, order.paid.
 * The raw body is read with request.text() — never re-serialised.
 */
export async function POST(request: Request) {
  try {
    const { RAZORPAY_WEBHOOK_SECRET } = webhookEnv();
    const rawBody = await request.text();
    if (rawBody.length > 1_000_000) return json({ error: "payload_too_large" }, 413);
    const result = await handleRazorpayWebhook({
      rawBody,
      signature: request.headers.get("x-razorpay-signature"),
      eventId: request.headers.get("x-razorpay-event-id"),
      webhookSecret: RAZORPAY_WEBHOOK_SECRET,
    });
    return json({ outcome: result.outcome }, result.httpStatus);
  } catch (error) {
    return errorResponse(error);
  }
}
