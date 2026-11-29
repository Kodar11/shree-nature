import { assertSameOrigin, errorResponse, json } from "@/lib/http";
import { clientIdentifier, rateLimit } from "@/lib/rate-limit";
import { verifyPaymentSchema } from "@/lib/validation/checkout";
import { CheckoutError, verifyCheckoutPayment } from "@/lib/services/checkout";

export async function POST(request: Request) {
  try {
    if (!assertSameOrigin(request)) return json({ error: "forbidden_origin" }, 403);
    const limit = await rateLimit("verify", clientIdentifier(request.headers), 30, 600);
    if (!limit.ok) return json({ error: "rate_limited" }, 429);

    const input = verifyPaymentSchema.parse(await request.json());
    const result = await verifyCheckoutPayment(input);
    return json({ paymentStatus: result.paymentStatus, publicToken: result.publicToken });
  } catch (error) {
    if (error instanceof CheckoutError) {
      const status = error.code === "order_not_found" ? 404 : error.code === "signature_invalid" ? 400 : 409;
      return json({ error: error.code }, status);
    }
    return errorResponse(error);
  }
}
