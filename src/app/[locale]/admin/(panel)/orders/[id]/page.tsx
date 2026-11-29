import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Mail, Phone } from "lucide-react";
import { requireAdminPage } from "@/lib/auth/page-guard";
import { getOrderDetail } from "@/lib/services/admin";
import { allowedAdminTransitions, type OrderStatus } from "@/lib/orders/status";
import { formatInr } from "@/lib/pricing";
import { Badge } from "@/components/ui/primitives";
import { OrderActions } from "@/components/admin/order-actions";
import { CopyButton } from "@/components/admin/client";
import { InfoRow, OrderStatusBadge, Panel, PaymentStatusBadge, dateTime, kitCount, requestTime, timeAgo } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

const FLOW: { status: OrderStatus; label: string }[] = [
  { status: "PAID", label: "Paid" },
  { status: "PROCESSING", label: "Packing" },
  { status: "DISPATCHED", label: "Dispatched" },
  { status: "DELIVERED", label: "Delivered" },
];

function Progress({ status }: { status: OrderStatus }) {
  const index = FLOW.findIndex((f) => f.status === status);
  if (index === -1) {
    const ended = status === "CANCELLED" || status === "REFUNDED" || status === "PARTIALLY_REFUNDED";
    return (
      <p className={cn("rounded-xl px-4 py-2.5 text-sm", ended ? "bg-danger-50 text-danger" : "bg-cream-200 text-charcoal")}>
        {ended ? "This order is closed — no further fulfilment." : "Waiting for the customer to complete payment. Nothing to ship yet."}
      </p>
    );
  }
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Fulfilment progress">
      {FLOW.map((f, i) => {
        const done = i < index;
        const current = i === index;
        return (
          <li key={f.status} aria-current={current ? "step" : undefined} className="flex flex-col gap-1.5">
            <span className={cn("h-1.5 rounded-full", i <= index ? "bg-forest" : "bg-cream-200")} />
            <span className={cn("flex items-center gap-1 text-xs font-semibold sm:text-sm", current ? "text-forest" : done ? "text-charcoal/70" : "text-muted/70")}>
              {done ? <Check className="size-3.5" aria-hidden /> : null}
              {f.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default async function AdminOrderDetail({ params }: PageProps<"/[locale]/admin/orders/[id]">) {
  await requireAdminPage();
  const { id } = await params;
  const order = await getOrderDetail(id);
  if (!order) notFound();
  const now = requestTime();
  const kits = kitCount(order.items);
  const address = [order.customerName, order.addressLine1, order.addressLine2, order.locality, `${order.city}, ${order.state} ${order.pinCode}`, "India", `Phone: +91 ${order.phone}`]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="space-y-5">
      <Link href={`/admin/orders?mode=${order.mode}`} className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> All orders
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[1.75rem] leading-tight">{order.orderNumber}</h1>
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
            {order.mode === "TEST" ? <Badge tone="gold">Test</Badge> : <Badge tone="outline">Live</Badge>}
          </div>
          <p className="mt-1 text-sm text-muted">
            Placed {dateTime.format(order.createdAt)} ({timeAgo(order.createdAt, now)}) · {kits} kit{kits === 1 ? "" : "s"} · {formatInr(order.totalPaise)}
          </p>
        </div>
        <CopyButton value={order.orderNumber} label="Copy order no." />
      </div>

      <div className="rounded-2xl border border-line bg-white p-4"><Progress status={order.status} /></div>

      <div className="grid gap-5 lg:grid-cols-[1fr_21rem]">
        <div className="min-w-0 space-y-5">
          <Panel title="Ship to" action={<CopyButton value={address} label="Copy address" />}>
            <div className="grid gap-5 sm:grid-cols-2">
              <address className="not-italic leading-relaxed">
                <span className="font-semibold text-charcoal">{order.customerName}</span><br />
                {order.addressLine1}<br />
                {order.addressLine2 ? <>{order.addressLine2}<br /></> : null}
                {order.locality}<br />
                {order.city}, {order.state} <strong>{order.pinCode}</strong>
              </address>
              <div className="space-y-2 text-sm">
                <a href={`tel:+91${order.phone}`} className="flex items-center gap-2 text-forest hover:underline"><Phone className="size-4" aria-hidden /> +91 {order.phone}</a>
                <a href={`mailto:${order.email}`} className="flex items-center gap-2 break-all text-forest hover:underline"><Mail className="size-4 shrink-0" aria-hidden /> {order.email}</a>
                {order.trackingNumber ? (
                  <p className="rounded-xl bg-sage-100 px-3 py-2 text-charcoal">
                    {order.courierName} · <span className="font-mono">{order.trackingNumber}</span>
                    {order.trackingUrl ? <> · <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="text-forest underline">Track</a></> : null}
                  </p>
                ) : <p className="text-muted">No tracking yet</p>}
              </div>
            </div>
          </Panel>

          <Panel title={`Kits to pack (${kits})`} bodyClassName="p-0">
            <ul className="divide-y divide-line/70">
              {order.items.map((i) => (
                <li key={i.id} className="flex items-start gap-4 px-5 py-3.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sage-100 font-semibold text-forest tabular-nums">{i.quantity}×</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-charcoal">{i.treeName} <span className="font-normal text-muted" lang="mr">({i.treeNameMr})</span></p>
                    <p className="text-sm text-muted">{i.nakshatraName} #{i.nakshatraNumber} · <i>{i.botanicalName}</i></p>
                    {i.recipientName ? <p className="mt-0.5 text-sm">For <strong>{i.recipientName}</strong></p> : null}
                    <p className="text-xs text-muted">{i.sku}</p>
                  </div>
                  <span className="text-sm tabular-nums">{formatInr(i.lineTotalPaise)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1 border-t border-line px-5 py-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{formatInr(order.subtotalPaise)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="tabular-nums">{formatInr(order.deliveryPaise)}</dd></div>
              <div className="flex justify-between font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatInr(order.totalPaise)}</dd></div>
              {order.refundAmountPaise != null ? (
                <div className="flex justify-between text-danger"><dt>Refunded ({order.refundReference})</dt><dd className="tabular-nums">−{formatInr(order.refundAmountPaise)}</dd></div>
              ) : null}
            </dl>
          </Panel>

          <Panel title="History" bodyClassName="p-0">
            {order.activities.length === 0 ? <p className="p-5 text-sm text-muted">No activity yet.</p> : (
              <ol className="space-y-0 px-5 py-4">
                {order.activities.map((a) => (
                  <li key={a.id} className="relative border-l-2 border-sage-300 pb-4 pl-4 last:pb-0">
                    <span className="absolute -left-[5px] top-1.5 size-2 rounded-full bg-sage" aria-hidden />
                    <p className="text-sm"><span className="mr-2 text-xs font-semibold uppercase tracking-wide text-muted">{a.kind.replace("_", " ").toLowerCase()}</span>{a.message}</p>
                    <p className="text-xs text-muted">{dateTime.format(a.createdAt)}{a.actorEmail ? ` · ${a.actorEmail}` : ""}</p>
                  </li>
                ))}
              </ol>
            )}
          </Panel>

          <div className="grid gap-5 xl:grid-cols-2">
            <Panel title="Payments" bodyClassName="p-0">
              {order.payments.length === 0 ? <p className="p-5 text-sm text-muted">No payment records.</p> : (
                <ul className="divide-y divide-line/70">
                  {order.payments.map((p) => (
                    <li key={p.id} className="px-5 py-3">
                      <dl>
                        <InfoRow label="Status"><PaymentStatusBadge status={p.status} />{p.signatureVerified ? <span className="ml-2 text-xs text-forest">Signature verified</span> : null}</InfoRow>
                        <InfoRow label="Amount">{formatInr(p.amountPaise)}{p.method ? ` · ${p.method}` : ""}</InfoRow>
                        <InfoRow label="Payment ID"><span className="font-mono text-xs">{p.gatewayPaymentId ?? "—"}</span></InfoRow>
                        <InfoRow label="Gateway order"><span className="font-mono text-xs">{p.gatewayOrderId}</span></InfoRow>
                        {p.errorDescription ? <InfoRow label="Error"><span className="text-danger">{p.errorCode}: {p.errorDescription}</span></InfoRow> : null}
                      </dl>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel title="Emails sent" bodyClassName="p-0">
              {order.emails.length === 0 ? <p className="p-5 text-sm text-muted">No emails attempted.</p> : (
                <ul className="divide-y divide-line/70 text-sm">
                  {order.emails.map((e) => (
                    <li key={e.id} className="px-5 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs">{e.template}</span>
                        <Badge tone={e.status === "SENT" ? "forest" : e.status === "FAILED" ? "danger" : "neutral"}>{e.status}</Badge>
                      </div>
                      <p className="text-xs text-muted">{dateTime.format(e.createdAt)}</p>
                      {e.error ? <p className="text-xs text-danger">{e.error}</p> : null}
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          <p className="text-xs text-muted">
            Updated {dateTime.format(order.updatedAt)} · customer language {order.locale} · terms accepted {dateTime.format(order.termsAcceptedAt)}
          </p>
        </div>

        <aside className="order-first lg:order-none">
          <OrderActions
            orderId={order.id}
            status={order.status}
            allowed={allowedAdminTransitions(order.status)}
            totalPaise={order.totalPaise}
            tracking={{ courierName: order.courierName, trackingNumber: order.trackingNumber, trackingUrl: order.trackingUrl }}
          />
        </aside>
      </div>
    </div>
  );
}
