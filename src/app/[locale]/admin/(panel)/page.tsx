import Link from "next/link";
import { ArrowRight, Boxes, CheckCircle2, IndianRupee, Inbox, MessageSquare, PackageOpen, Truck } from "lucide-react";
import { requireAdminPage } from "@/lib/auth/page-guard";
import { getDashboardMetrics, getInquiryCounts, listOrdersNeedingAction, listRecentOpenInquiries } from "@/lib/services/admin";
import { formatInr } from "@/lib/pricing";
import {
  EmptyState, InquiryStatusBadge, ModeTabs, OrderStatusBadge, PageHeader, Panel, StatCard, TestModeNotice, kitCount, requestTime, timeAgo,
} from "@/components/admin/ui";

export default async function AdminDashboard({ searchParams }: PageProps<"/[locale]/admin">) {
  await requireAdminPage();
  const sp = await searchParams;
  const mode = sp.mode === "LIVE" ? "LIVE" : "TEST";
  const [m, inquiryCounts, toShip, inquiries] = await Promise.all([
    getDashboardMetrics(mode),
    getInquiryCounts(),
    listOrdersNeedingAction(mode),
    listRecentOpenInquiries(),
  ]);
  const now = requestTime();
  const o = (extra: string) => `/admin/orders?mode=${mode}${extra}`;

  return (
    <div className="space-y-6">
      <PageHeader title="Overview" subtitle="What needs your attention today.">
        <ModeTabs mode={mode} basePath="/admin" />
      </PageHeader>
      {mode === "TEST" ? <TestModeNotice /> : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="To pack" value={m.counts.PAID} hint="Paid, not started" href={o("&status=PAID")} icon={PackageOpen} emphasis={m.counts.PAID > 0} />
        <StatCard label="To dispatch" value={m.counts.PROCESSING} hint="Packing in progress" href={o("&status=PROCESSING")} icon={Boxes} emphasis={m.counts.PROCESSING > 0} />
        <StatCard label="On the way" value={m.counts.DISPATCHED} hint="Dispatched" href={o("&status=DISPATCHED")} icon={Truck} />
        <StatCard label="New inquiries" value={inquiryCounts.OPEN} hint={`${inquiryCounts.IN_PROGRESS} in progress`} href="/admin/inquiries?status=OPEN" icon={MessageSquare} emphasis={inquiryCounts.OPEN > 0} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel
          title={`Orders to fulfil (${m.counts.PAID + m.counts.PROCESSING})`}
          action={<Link href={o("")} className="flex items-center gap-1 text-sm font-semibold text-forest hover:underline">All orders <ArrowRight className="size-3.5" aria-hidden /></Link>}
          bodyClassName="p-0"
        >
          {toShip.length === 0 ? (
            <EmptyState icon={CheckCircle2} title="All caught up">No paid orders are waiting to be packed or dispatched.</EmptyState>
          ) : (
            <ul className="divide-y divide-line/70">
              {toShip.map((order) => (
                <li key={order.id}>
                  <Link href={`/admin/orders/${order.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-cream-50">
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-x-2 font-semibold text-charcoal">
                        {order.customerName}
                        <span className="font-mono text-xs font-normal text-muted">{order.orderNumber}</span>
                      </p>
                      <p className="text-sm text-muted">
                        {kitCount(order.items)} kit{kitCount(order.items) === 1 ? "" : "s"} · {order.city} {order.pinCode} · {formatInr(order.totalPaise)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <OrderStatusBadge status={order.status} />
                      <span className="text-xs text-muted">{timeAgo(order.createdAt, now)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Inquiries awaiting reply"
          action={<Link href="/admin/inquiries" className="flex items-center gap-1 text-sm font-semibold text-forest hover:underline">All inquiries <ArrowRight className="size-3.5" aria-hidden /></Link>}
          bodyClassName="p-0"
        >
          {inquiries.length === 0 ? (
            <EmptyState icon={Inbox} title="Inbox is clear">No open customer inquiries.</EmptyState>
          ) : (
            <ul className="divide-y divide-line/70">
              {inquiries.map((q) => (
                <li key={q.id}>
                  <Link href={`/admin/inquiries/${q.id}`} className="block px-5 py-3 hover:bg-cream-50">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-semibold text-charcoal">{q.name}</p>
                      <InquiryStatusBadge status={q.status} />
                    </div>
                    <p className="truncate text-sm text-charcoal/80">{q.subject || q.message}</p>
                    <p className="text-xs text-muted">{timeAgo(q.createdAt, now)}{q.orderNumber ? ` · ${q.orderNumber}` : ""}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <section aria-label="Totals" className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total orders" value={m.total} hint={`${m.counts.DELIVERED} delivered`} href={o("")} icon={Boxes} />
        <StatCard label="Collected" value={formatInr(m.collectedPaise)} hint="Captured payments" icon={IndianRupee} />
        <StatCard label="Refunds recorded" value={formatInr(m.refundedPaise)} hint={`${m.counts.CANCELLED} cancelled`} icon={IndianRupee} />
      </section>
    </div>
  );
}
