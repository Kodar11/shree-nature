import { assertSameOrigin, errorResponse, json } from "@/lib/http";
import { clientIdentifier, rateLimit } from "@/lib/rate-limit";
import { checkoutSchema } from "@/lib/validation/checkout";
import { CheckoutError, createCheckout } from "@/lib/services/checkout";
import { PricingError } from "@/lib/pricing";

export async function POST(request: Request) {
  try {
    if (!assertSameOrigin(request)) return json({ error: "forbidden_origin" }, 403);
    const limit = await rateLimit("checkout", clientIdentifier(request.headers), 10, 600);
    if (!limit.ok) return json({ error: "rate_limited", retryAfterSeconds: limit.retryAfterSeconds }, 429);

    const input = checkoutSchema.parse(await request.json());
    const result = await createCheckout(input);
    return json(result, 201);
  } catch (error) {
    if (error instanceof PricingError) return json({ error: "invalid_cart", message: error.message }, 400);
    if (error instanceof CheckoutError) return json({ error: error.code }, 502);
    return errorResponse(error);
  }
}
