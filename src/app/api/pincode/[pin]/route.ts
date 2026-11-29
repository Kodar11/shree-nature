import { z } from "zod";
import { errorResponse, json } from "@/lib/http";
import { clientIdentifier, rateLimit } from "@/lib/rate-limit";
import { lookupPinCode } from "@/lib/services/pincode";

const pinSchema = z.string().regex(/^[1-9]\d{5}$/);

/** PIN code → state / district / city, used to pre-fill the checkout address. */
export async function GET(request: Request, ctx: RouteContext<"/api/pincode/[pin]">) {
  try {
    const limit = await rateLimit("pincode", clientIdentifier(request.headers), 40, 10 * 60);
    if (!limit.ok) return json({ error: "rate_limited" }, 429);
    const pin = pinSchema.parse((await ctx.params).pin);
    let result;
    try {
      result = await lookupPinCode(pin);
    } catch (e) {
      console.warn("[pincode] lookup failed:", e instanceof Error ? e.message : "unknown");
      return json({ error: "lookup_unavailable" }, 503);
    }
    if (!result) return json({ error: "not_found" }, 404);
    return json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
