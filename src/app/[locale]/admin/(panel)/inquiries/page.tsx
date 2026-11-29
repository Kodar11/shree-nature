import Link from "next/link";
import { Inbox, MessageSquareText, Search, X } from "lucide-react";
import { requireAdminPage } from "@/lib/auth/page-guard";
import { INQUIRY_STATUSES, getInquiryCounts, listInquiries } from "@/lib/services/admin";
import { Input } from "@/components/ui/form";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, FilterChips, INQUIRY_LABEL, InquiryStatusBadge, PageHeader, dateTime, requestTime, timeAgo } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export default async function AdminInquiries({ searchParams }: PageProps<"/[locale]/admin/inquiries">) {
  await requireAdminPage();
  const sp = await searchParams;
  const status = INQUIRY_STATUSES.find((s) => s === sp.status);
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const [inquiries, counts] = await Promise.all([listInquiries(status, q), getInquiryCounts()]);
  const now = requestTime();
  const href = (patch: { status?: string; q?: string }) => {
    const p = new URLSearchParams();
    const s = "status" in patch ? patch.status : status;
    const query = "q" in patch ? patch.q : q;
    if (s) p.set("status", s);
    if (query) p.set("q", query);
    const str = p.toString();
    return `/admin/inquiries${str ? `?${str}` : ""}`;
  };
  const all = counts.OPEN + counts.IN_PROGRESS + counts.RESOLVED;

  return (
    <div className="space-y-5">
      <PageHeader title="Customer inquiries" subtitle={`${counts.OPEN} new · ${counts.IN_PROGRESS} in progress · ${counts.RESOLVED} resolved`} />

      <div className="space-y-3">
        <form method="get" role="search" className="flex gap-2">
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <label className="relative flex-1">
            <span className="sr-only">Search inquiries</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input name="q" defaultValue={q} placeholder="Search name, email, phone, subject or order number" className="h-11 bg-white pl-10" />
          </label>
          <button className={buttonVariants({ size: "md" })} type="submit">Search</button>
          {q ? (
            <Link href={href({ q: undefined })} className={buttonVariants({ variant: "ghost", size: "md" })} aria-label="Clear search">
              <X aria-hidden /> <span className="hidden sm:inline">Clear</span>
            </Link>
          ) : null}
        </form>
        <FilterChips
          label="Filter by status"
          items={[
            { href: href({ status: undefined }), label: "All", count: all, active: !status },
            ...INQUIRY_STATUSES.map((s) => ({ href: href({ status: s }), label: INQUIRY_LABEL[s], count: counts[s], active: status === s })),
          ]}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {inquiries.length === 0 ? (
          <EmptyState icon={Inbox} title={q ? "No inquiries match your search" : "No inquiries here"}>
            {q ? "Try another name, email or order number." : "New messages from the contact form will appear here."}
          </EmptyState>
        ) : (
          <ul className="divide-y divide-line/70">
            {inquiries.map((item) => (
              <li key={item.id}>
                <Link href={`/admin/inquiries/${item.id}`} className={cn("flex gap-4 px-5 py-4 hover:bg-cream-50", item.status === "OPEN" && "bg-gold-100/25")}>
                  <span
                    aria-hidden
                    className={cn("mt-2 size-2 shrink-0 rounded-full", item.status === "OPEN" ? "bg-gold" : item.status === "IN_PROGRESS" ? "bg-sage" : "bg-cream-200")}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <p className={cn("text-charcoal", item.status === "OPEN" ? "font-semibold" : "font-medium")}>
                        {item.name} <span className="text-sm font-normal text-muted">{item.email}</span>
                      </p>
                      <span className="text-xs text-muted" title={dateTime.format(item.createdAt)}>{timeAgo(item.createdAt, now)}</span>
                    </div>
                    <p className="mt-0.5 font-medium text-forest">{item.subject || "(no subject)"}</p>
                    <p className="line-clamp-2 text-sm text-muted">{item.message}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                      <InquiryStatusBadge status={item.status} />
                      {item.orderNumber ? <span className="rounded-full border border-line px-2 py-0.5 font-mono">{item.orderNumber}</span> : null}
                      {item._count.notes > 0 ? (
                        <span className="flex items-center gap-1"><MessageSquareText className="size-3.5" aria-hidden /> {item._count.notes} note{item._count.notes === 1 ? "" : "s"}</span>
                      ) : null}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      {inquiries.length === 200 ? <p className="text-center text-xs text-muted">Showing the 200 most recent. Use search or a status filter to narrow down.</p> : null}
    </div>
  );
}
