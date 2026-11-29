import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, PackageSearch, Search, X } from "lucide-react";
import { requireAdminPage } from "@/lib/auth/page-guard";
import { getDashboardMetrics, listOrders, orderListQuery } from "@/lib/services/admin";
import type { OrderStatus } from "@/lib/orders/status";
import { orderStatusLabel } from "@/lib/orders/labels";
import { formatInr } from "@/lib/pricing";
import { Input } from "@/components/ui/form";
import { buttonVariants } from "@/components/ui/button";
import {
  EmptyState, FilterChips, ModeTabs, ORDER_NEXT_STEP, OrderStatusBadge, PageHeader, PaymentStatusBadge, TestModeNotice, dateTime, kitCount, requestTime, timeAgo,
} from "@/components/admin/ui";

/** Chip order follows the fulfilment flow; rarely used statuses only show when they have orders. */
const CHIPS: { status: OrderStatus; label?: string; always?: boolean }[] = [
  { status: "PAID", label: "To pack", always: true },
  { status: "PROCESSING", label: "Packing", always: true },
  { status: "DISPATCHED", always: true },
  { status: "DELIVERED", always: true },
  { status: "AWAITING_PAYMENT" },
  { status: "NEW" },
  { status: "CANCELLED" },
  { status: "PARTIALLY_REFUNDED" },
  { status: "REFUNDED" },
];

export default async function AdminOrders({ searchParams }: PageProps<"/[locale]/admin/orders">) {
  await requireAdminPage();
  const raw = await searchParams;
  const query = orderListQuery.parse({
    q: typeof raw.q === "string" && raw.q ? raw.q : undefined,
    status: typeof raw.status === "string" && raw.status ? raw.status : undefined,
    mode: raw.mode === "LIVE" ? "LIVE" : "TEST",
    page: typeof raw.page === "string" ? raw.page : 1,
  });
  const [{ orders, total, pages }, metrics] = await Promise.all([listOrders(query), getDashboardMetrics(query.mode)]);
  const now = requestTime();
  const qs = (patch: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const merged = { q: query.q, status: query.status, mode: query.mode, page: query.page, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && v !== "" && !(k === "page" && v === 1)) p.set(k, String(v));
    return `?${p.toString()}`;
  };

  const chips = [
    { href: qs({ status: undefined, page: undefined }), label: "All", count: metrics.total, active: !query.status },
    ...CHIPS.filter((c) => c.always || metrics.counts[c.status] > 0 || query.status === c.status).map((c) => ({
      href: qs({ status: c.status, page: undefined }),
      label: c.label ?? orderStatusLabel(c.status),
      count: metrics.counts[c.status],
      active: query.status === c.status,
    })),
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Orders" subtitle={`${total} ${total === 1 ? "order" : "orders"}${query.status || query.q ? " match these filters" : ""}`}>
        <ModeTabs mode={query.mode} basePath="/admin/orders" />
        <a href={`/api/admin/orders/export${qs({ page: undefined })}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>
          <Download aria-hidden /> Export CSV
        </a>
      </PageHeader>
      {query.mode === "TEST" ? <TestModeNotice /> : null}

      <div className="space-y-3">
        <form method="get" role="search" className="flex gap-2">
          <input type="hidden" name="mode" value={query.mode} />
          {query.status ? <input type="hidden" name="status" value={query.status} /> : null}
          <label className="relative flex-1">
            <span className="sr-only">Search orders</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input name="q" defaultValue={query.q} placeholder="Search order number, name, email, phone or PIN" className="h-11 bg-white pl-10" />
          </label>
          <button className={buttonVariants({ size: "md" })} type="submit">Search</button>
          {query.q ? (
            <Link href={qs({ q: undefined, page: undefined })} className={buttonVariants({ variant: "ghost", size: "md" })} aria-label="Clear search">
              <X aria-hidden /> <span className="hidden sm:inline">Clear</span>
            </Link>
          ) : null}
        </form>
        <FilterChips label="Filter by status" items={chips} />
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white">
          <EmptyState icon={PackageSearch} title="No orders found">Try a different status or search term.</EmptyState>
        </div>
      ) : (
        <>
          {/* Desktop: table */}
          <div className="hidden overflow-hidden rounded-2xl border border-line bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-cream-50 text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Ship to</th>
                  <th className="px-4 py-3 text-right font-semibold">Kits</th>
                  <th className="px-4 py-3 text-right font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {orders.map((o) => (
                  <tr key={o.id} className="group hover:bg-cream-50">
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${o.id}`} className="font-semibold text-forest underline-offset-2 group-hover:underline">{o.orderNumber}</Link>
                      <p className="text-xs text-muted" title={dateTime.format(o.createdAt)}>{timeAgo(o.createdAt, now)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-charcoal">{o.customerName}</p>
                      <p className="text-xs text-muted">+91 {o.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-charcoal/90">{o.city}<span className="block text-xs text-muted">{o.state} {o.pinCode}</span></td>
                    <td className="px-4 py-3 text-right tabular-nums">{kitCount(o.items)}</td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">{formatInr(o.totalPaise)}</td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={o.status} />
                      {ORDER_NEXT_STEP[o.status] ? <p className="mt-1 text-xs text-muted">{ORDER_NEXT_STEP[o.status]}</p> : null}
                    </td>
                    <td className="px-4 py-3"><PaymentStatusBadge status={o.paymentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile: cards */}
          <ul className="space-y-2 md:hidden">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="block rounded-2xl border border-line bg-white p-4 active:bg-cream-50">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-charcoal">{o.customerName}</p>
                      <p className="font-mono text-xs text-muted">{o.orderNumber}</p>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </div>
                  <p className="mt-2 text-sm text-muted">
                    {kitCount(o.items)} kit{kitCount(o.items) === 1 ? "" : "s"} · {formatInr(o.totalPaise)} · {o.city} {o.pinCode}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">{timeAgo(o.createdAt, now)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {pages > 1 ? (
        <nav aria-label="Pagination" className="flex items-center justify-between text-sm">
          {query.page > 1 ? (
            <Link href={qs({ page: query.page - 1 })} className={buttonVariants({ variant: "secondary", size: "sm" })}><ChevronLeft aria-hidden /> Previous</Link>
          ) : <span />}
          <span className="text-muted">Page {query.page} of {pages}</span>
          {query.page < pages ? (
            <Link href={qs({ page: query.page + 1 })} className={buttonVariants({ variant: "secondary", size: "sm" })}>Next <ChevronRight aria-hidden /></Link>
          ) : <span />}
        </nav>
      ) : null}
    </div>
  );
}
