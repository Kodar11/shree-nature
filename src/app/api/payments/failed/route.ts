import { assertSameOrigin, errorResponse, json } from "@/lib/http";
import { clientIdentifier, rateLimit } from "@/lib/rate-limit";
import { paymentFailedSchema } from "@/lib/validation/checkout";
import { CheckoutError, recordCheckoutFailure } from "@/lib/services/checkout";

/** Records a failure/dismissal reported by Checkout. Status comes from the gateway, not the browser. */
export async function POST(request: Request) {
  try {
    if (!assertSameOrigin(request)) return json({ error: "forbidden_origin" }, 403);
    const limit = await rateLimit("failed", clientIdentifier(request.headers), 30, 600);
    if (!limit.ok) return json({ error: "rate_limited" }, 429);

    const input = paymentFailedSchema.parse(await request.json());
    const result = await recordCheckoutFailure(input);
    return json(result);
  } catch (error) {
    if (error instanceof CheckoutError) return json({ error: error.code }, 404);
    return errorResponse(error);
  }
}
