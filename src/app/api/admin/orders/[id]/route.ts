import { z } from "zod";
import { assertSameOrigin, errorResponse, json } from "@/lib/http";
import { requireAdmin } from "@/lib/auth/guard";
import {
  addOrderNote,
  noteSchema,
  recordRefund,
  refundSchema,
  resendEmail,
  resendSchema,
  statusUpdateSchema,
  trackingSchema,
  updateOrderStatus,
  updateTracking,
} from "@/lib/services/admin";
import { InvalidTransitionError } from "@/lib/orders/status";

const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("status"), data: statusUpdateSchema }),
  z.object({ action: z.literal("note"), data: noteSchema }),
  z.object({ action: z.literal("tracking"), data: trackingSchema }),
  z.object({ action: z.literal("refund"), data: refundSchema }),
  z.object({ action: z.literal("resend"), data: resendSchema }),
]);

export async function POST(request: Request, ctx: RouteContext<"/api/admin/orders/[id]">) {
  try {
    if (!assertSameOrigin(request)) return json({ error: "forbidden_origin" }, 403);
    const admin = await requireAdmin(request.headers);
    const { id } = await ctx.params;
    const body = actionSchema.parse(await request.json());

    switch (body.action) {
      case "status":
        await updateOrderStatus(id, body.data, admin);
        break;
      case "note":
        await addOrderNote(id, body.data, admin);
        break;
      case "tracking":
        await updateTracking(id, body.data, admin);
        break;
      case "refund":
        await recordRefund(id, body.data, admin);
        break;
      case "resend": {
        const result = await resendEmail(id, body.data, admin);
        return json({ ok: result.status === "SENT", email: result });
      }
    }
    return json({ ok: true });
  } catch (error) {
    if (error instanceof InvalidTransitionError) return json({ error: "invalid_transition", message: error.message }, 409);
    if (error instanceof Error && error.message.includes("modified by someone else")) return json({ error: "conflict", message: error.message }, 409);
    return errorResponse(error);
  }
}
