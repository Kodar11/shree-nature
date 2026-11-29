import { assertSameOrigin, errorResponse, json } from "@/lib/http";
import { clientIdentifier, rateLimit } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validation/checkout";
import { db } from "@/lib/db";
import { sendInquiryEmails } from "@/lib/email/send";

export async function POST(request: Request) {
  try {
    if (!assertSameOrigin(request)) return json({ error: "forbidden_origin" }, 403);
    const limit = await rateLimit("contact", clientIdentifier(request.headers), 5, 3600);
    if (!limit.ok) return json({ error: "rate_limited", retryAfterSeconds: limit.retryAfterSeconds }, 429);

    const input = contactSchema.parse(await request.json());
    // Honeypot filled → pretend success, store nothing.
    if (input.website) return json({ ok: true }, 201);

    const inquiry = await db().contactInquiry.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone || null,
        subject: input.subject || null,
        orderNumber: input.orderNumber || null,
        message: input.message,
        locale: input.locale,
      },
    });
    await sendInquiryEmails(inquiry.id);
    return json({ ok: true, reference: `Q-${inquiry.id.slice(-8).toUpperCase()}` }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
