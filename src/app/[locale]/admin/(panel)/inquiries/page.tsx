import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/page-guard";
import { listInquiries } from "@/lib/services/admin";
import { Badge, Card } from "@/components/ui/primitives";
import { dateTime } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

const STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED"] as const;

export default async function AdminInquiries({ searchParams }: PageProps<"/[locale]/admin/inquiries">) {
  await requireAdminPage();
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === sp.status);
  const inquiries = await listInquiries(status);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Customer inquiries</h1>
        <div className="flex gap-1 rounded-full bg-forest/5 p-1">
          <Link href="/admin/inquiries" className={cn("rounded-full px-3 py-1.5 text-sm font-semibold", !status ? "bg-forest text-cream" : "text-forest")}>All</Link>
          {STATUSES.map((s) => (
            <Link key={s} href={`/admin/inquiries?status=${s}`} className={cn("rounded-full px-3 py-1.5 text-sm font-semibold", status === s ? "bg-forest text-cream" : "text-forest")}>{s.replace("_", " ")}</Link>
          ))}
        </div>
      </div>
      <Card className="divide-y divide-line">
        {inquiries.length === 0 ? <p className="p-8 text-center text-muted">No inquiries.</p> : inquiries.map((q) => (
          <Link key={q.id} href={`/admin/inquiries/${q.id}`} className="flex flex-col gap-1 p-4 hover:bg-cream-50 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-semibold text-forest">{q.subject || "(no subject)"} <span className="font-normal text-muted">— {q.name}</span></p>
              <p className="truncate text-sm text-muted">{q.message}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2 text-sm">
              <Badge tone={q.status === "RESOLVED" ? "forest" : q.status === "OPEN" ? "gold" : "sage"}>{q.status.replace("_", " ")}</Badge>
              <span className="text-muted">{dateTime.format(q.createdAt)}</span>
            </div>
          </Link>
        ))}
      </Card>
    </div>
  );
}
