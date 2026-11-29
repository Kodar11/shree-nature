import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth/page-guard";
import { getInquiry } from "@/lib/services/admin";
import { Badge, Card } from "@/components/ui/primitives";
import { InquiryActions } from "@/components/admin/inquiry-actions";
import { dateTime } from "@/components/admin/ui";

export default async function AdminInquiryDetail({ params }: PageProps<"/[locale]/admin/inquiries/[id]">) {
  await requireAdminPage();
  const { id } = await params;
  const q = await getInquiry(id);
  if (!q) notFound();
  return (
    <div className="space-y-6">
      <Link href="/admin/inquiries" className="text-sm text-forest underline">← All inquiries</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl">{q.subject || "Inquiry"}</h1>
        <Badge tone={q.status === "RESOLVED" ? "forest" : "gold"}>{q.status.replace("_", " ")}</Badge>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card className="p-5">
            <p className="text-sm text-muted">Q-{q.id.slice(-8).toUpperCase()} · {dateTime.format(q.createdAt)} · language {q.locale}</p>
            <p className="mt-2 font-semibold">{q.name}</p>
            <p className="text-sm"><a href={`mailto:${q.email}`} className="text-forest underline">{q.email}</a>{q.phone ? ` · ${q.phone}` : ""}</p>
            {q.orderNumber ? <p className="text-sm">Order: <Link href={`/admin/orders?q=${encodeURIComponent(q.orderNumber)}`} className="text-forest underline">{q.orderNumber}</Link></p> : null}
            {/* Rendered as text — never as HTML. */}
            <p className="mt-4 whitespace-pre-wrap rounded-xl bg-cream-50 p-4">{q.message}</p>
          </Card>
          <Card className="p-5">
            <h2 className="mb-3 text-lg">Notes & history</h2>
            {q.notes.length === 0 ? <p className="text-sm text-muted">No notes yet.</p> : (
              <ol className="space-y-3 text-sm">
                {q.notes.map((n) => (
                  <li key={n.id} className="border-l-2 border-sage pl-3">
                    <p className="whitespace-pre-wrap">{n.message}</p>
                    <p className="text-xs text-muted">{dateTime.format(n.createdAt)}{n.actorEmail ? ` · ${n.actorEmail}` : ""}</p>
                  </li>
                ))}
              </ol>
            )}
          </Card>
          <Card className="p-5 text-sm">
            <h2 className="mb-2 text-lg">Emails</h2>
            {q.emails.map((e) => <p key={e.id}><Badge tone={e.status === "SENT" ? "forest" : "danger"}>{e.status}</Badge> {e.template} → {e.to}{e.error ? ` (${e.error})` : ""}</p>)}
          </Card>
        </div>
        <aside><InquiryActions id={q.id} status={q.status} /></aside>
      </div>
    </div>
  );
}
