import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Package, Phone, Reply } from "lucide-react";
import { requireAdminPage } from "@/lib/auth/page-guard";
import { getInquiry } from "@/lib/services/admin";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";
import { InquiryActions } from "@/components/admin/inquiry-actions";
import { InfoRow, InquiryStatusBadge, OrderStatusBadge, Panel, dateTime, requestTime, timeAgo } from "@/components/admin/ui";

export default async function AdminInquiryDetail({ params }: PageProps<"/[locale]/admin/inquiries/[id]">) {
  await requireAdminPage();
  const { id } = await params;
  const q = await getInquiry(id);
  if (!q) notFound();
  // Link straight to the related order (in whichever mode it lives) instead of a search.
  const order = q.orderNumber
    ? await db().order.findFirst({ where: { orderNumber: q.orderNumber.trim() }, select: { id: true, orderNumber: true, status: true, mode: true } })
    : null;
  const now = requestTime();
  const ref = `Q-${q.id.slice(-8).toUpperCase()}`;
  const replySubject = `Re: ${q.subject || "Your message to Shree Nature"} [${ref}]`;

  return (
    <div className="space-y-5">
      <Link href="/admin/inquiries" className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> All inquiries
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[1.75rem] leading-tight">{q.subject || "Inquiry"}</h1>
            <InquiryStatusBadge status={q.status} />
          </div>
          <p className="mt-1 text-sm text-muted">{ref} · received {dateTime.format(q.createdAt)} ({timeAgo(q.createdAt, now)})</p>
        </div>
        <a href={`mailto:${q.email}?subject=${encodeURIComponent(replySubject)}`} className={buttonVariants({ size: "sm" })}>
          <Reply aria-hidden /> Reply by email
        </a>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_21rem]">
        <div className="min-w-0 space-y-5">
          <Panel title="Message">
            {/* Rendered as text — never as HTML. */}
            <p className="whitespace-pre-wrap leading-relaxed text-charcoal">{q.message}</p>
          </Panel>

          <Panel title={`Notes & history (${q.notes.length})`}>
            {q.notes.length === 0 ? <p className="text-sm text-muted">No notes yet. Notes are only visible to admins.</p> : (
              <ol>
                {q.notes.map((n) => (
                  <li key={n.id} className="relative border-l-2 border-sage-300 pb-4 pl-4 last:pb-0">
                    <span className="absolute -left-[5px] top-1.5 size-2 rounded-full bg-sage" aria-hidden />
                    <p className="whitespace-pre-wrap text-sm">{n.message}</p>
                    <p className="text-xs text-muted">{dateTime.format(n.createdAt)}{n.actorEmail ? ` · ${n.actorEmail}` : ""}</p>
                  </li>
                ))}
              </ol>
            )}
          </Panel>

          {q.emails.length ? (
            <Panel title="Emails">
              <ul className="space-y-1.5 text-sm">
                {q.emails.map((e) => (
                  <li key={e.id} className="flex flex-wrap items-center gap-2">
                    <Badge tone={e.status === "SENT" ? "forest" : e.status === "FAILED" ? "danger" : "neutral"}>{e.status}</Badge>
                    <span className="font-mono text-xs">{e.template}</span>
                    <span className="text-muted">→ {e.to}</span>
                    {e.error ? <span className="w-full text-xs text-danger">{e.error}</span> : null}
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
        </div>

        <aside className="order-first space-y-4 lg:order-none">
          <Panel title="From">
            <p className="font-semibold text-charcoal">{q.name}</p>
            <div className="mt-2 space-y-1.5 text-sm">
              <a href={`mailto:${q.email}`} className="flex items-center gap-2 break-all text-forest hover:underline"><Mail className="size-4 shrink-0" aria-hidden /> {q.email}</a>
              {q.phone ? <a href={`tel:${q.phone}`} className="flex items-center gap-2 text-forest hover:underline"><Phone className="size-4" aria-hidden /> {q.phone}</a> : null}
            </div>
            <dl className="mt-3 border-t border-line/70 pt-2">
              <InfoRow label="Language">{q.locale === "mr" ? "Marathi" : "English"}</InfoRow>
              {q.orderNumber ? (
                <InfoRow label="Order">
                  {order ? (
                    <Link href={`/admin/orders/${order.id}`} className="inline-flex flex-wrap items-center gap-2 text-forest hover:underline">
                      <Package className="size-4" aria-hidden /> {order.orderNumber} <OrderStatusBadge status={order.status} />
                    </Link>
                  ) : (
                    <span>{q.orderNumber} <span className="text-xs text-muted">(no matching order found)</span></span>
                  )}
                </InfoRow>
              ) : null}
            </dl>
          </Panel>
          <InquiryActions key={q.status} id={q.id} status={q.status} />
        </aside>
      </div>
    </div>
  );
}
