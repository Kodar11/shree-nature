import Link from "next/link";
import { Download, Search } from "lucide-react";
import { requireAdminPage } from "@/lib/auth/page-guard";
import { listOrders, orderListQuery } from "@/lib/services/admin";
import { ORDER_STATUSES } from "@/lib/orders/status";
import { orderStatusLabel } from "@/lib/orders/labels";
import { formatInr } from "@/lib/pricing";
import { Card } from "@/components/ui/primitives";
import { Input, Select } from "@/components/ui/form";
import { buttonVariants } from "@/components/ui/button";
import { ModeTabs, OrderStatusBadge, PaymentStatusBadge, dateTime } from "@/components/admin/ui";

export default async function AdminOrders({ searchParams }: PageProps<"/[locale]/admin/orders">) {
  await requireAdminPage();
  const raw = await searchParams;
  const query = orderListQuery.parse({
    q: typeof raw.q === "string" && raw.q ? raw.q : undefined,
    status: typeof raw.status === "string" && raw.status ? raw.status : undefined,
    mode: raw.mode === "LIVE" ? "LIVE" : "TEST",
    page: typeof raw.page === "string" ? raw.page : 1,
  });
  const { orders, total, pages } = await listOrders(query);
  const qs = (patch: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const merged = { q: query.q, status: query.status, mode: query.mode, page: query.page, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && v !== "") p.set(k, String(v));
    return `?${p.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Orders <span className="text-lg text-muted">({total})</span></h1>
        <div className="flex flex-wrap items-center gap-3">
          <ModeTabs mode={query.mode} basePath="/admin/orders" />
          <a href={`/api/admin/orders/export${qs({ page: undefined })}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>
            <Download aria-hidden /> CSV
          </a>
        </div>
      </div>

      <form method="get" className="flex flex-col gap-3 sm:flex-row">
        <input type="hidden" name="mode" value={query.mode} />
        <label className="relative flex-1">
          <span className="sr-only">Search</span>
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input name="q" defaultValue={query.q} placeholder="Order number, name, email, phone or PIN" className="pl-9" />
        </label>
        <Select name="status" defaultValue={query.status ?? ""} className="sm:w-56" aria-label="Status">
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{orderStatusLabel(s)}</option>)}
        </Select>
        <button className={buttonVariants({})} type="submit">Filter</button>
      </form>

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead className="border-b border-line bg-cream-50 text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Order</th>
              <th className="px-4 py-3 font-semibold">Placed</th>
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Kits</th>
              <th className="px-4 py-3 font-semibold">Total</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Payment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">No orders match these filters.</td></tr>
            ) : orders.map((o) => (
              <tr key={o.id} className="hover:bg-cream-50">
                <td className="px-4 py-3 font-semibold"><Link href={`/admin/orders/${o.id}`} className="text-forest hover:underline">{o.orderNumber}</Link></td>
                <td className="px-4 py-3 text-muted">{dateTime.format(o.createdAt)}</td>
                <td className="px-4 py-3">{o.customerName}<br /><span className="text-muted">{o.city}, {o.pinCode}</span></td>
                <td className="px-4 py-3">{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                <td className="px-4 py-3">{formatInr(o.totalPaise)}</td>
                <td className="px-4 py-3"><OrderStatusBadge status={o.status} /></td>
                <td className="px-4 py-3"><PaymentStatusBadge status={o.paymentStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {pages > 1 ? (
        <nav aria-label="Pagination" className="flex items-center justify-between text-sm">
          {query.page > 1 ? <Link href={qs({ page: query.page - 1 })} className="text-forest underline">← Previous</Link> : <span />}
          <span className="text-muted">Page {query.page} of {pages}</span>
          {query.page < pages ? <Link href={qs({ page: query.page + 1 })} className="text-forest underline">Next →</Link> : <span />}
        </nav>
      ) : null}
    </div>
  );
}
