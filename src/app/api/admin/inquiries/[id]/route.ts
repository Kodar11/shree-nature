import { z } from "zod";
import { assertSameOrigin, errorResponse, json } from "@/lib/http";
import { requireAdmin } from "@/lib/auth/guard";
import { addInquiryNote, inquiryStatusSchema, noteSchema, updateInquiryStatus } from "@/lib/services/admin";

const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("status"), data: inquiryStatusSchema }),
  z.object({ action: z.literal("note"), data: noteSchema }),
]);

export async function POST(request: Request, ctx: RouteContext<"/api/admin/inquiries/[id]">) {
  try {
    if (!assertSameOrigin(request)) return json({ error: "forbidden_origin" }, 403);
    const admin = await requireAdmin(request.headers);
    const { id } = await ctx.params;
    const body = actionSchema.parse(await request.json());
    if (body.action === "status") await updateInquiryStatus(id, body.data, admin);
    else await addInquiryNote(id, body.data, admin);
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
