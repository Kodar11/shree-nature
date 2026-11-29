import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth/page-guard";
import { getOrderDetail } from "@/lib/services/admin";
import { allowedAdminTransitions } from "@/lib/orders/status";
import { formatInr } from "@/lib/pricing";
import { Badge, Card } from "@/components/ui/primitives";
import { OrderActions } from "@/components/admin/order-actions";
import { OrderStatusBadge, PaymentStatusBadge, dateTime } from "@/components/admin/ui";

export default async function AdminOrderDetail({ params }: PageProps<"/[locale]/admin/orders/[id]">) {
  await requireAdminPage();
  const { id } = await params;
  const order = await getOrderDetail(id);
  if (!order) notFound();
  const kits = order.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="space-y-6">
      <Link href={`/admin/orders?mode=${order.mode}`} className="text-sm text-forest underline">← All orders</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl">{order.orderNumber}</h1>
        <OrderStatusBadge status={order.status} />
        <PaymentStatusBadge status={order.paymentStatus} />
        <Badge tone="outline">{order.mode}</Badge>
      </div>
      <p className="text-sm text-muted">Placed {dateTime.format(order.createdAt)} · updated {dateTime.format(order.updatedAt)} · language {order.locale}</p>

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-3 text-lg">Items · {kits} kit(s)</h2>
            <table className="w-full text-left text-sm">
              <thead className="text-muted"><tr><th className="py-2">Tree / Nakshatra</th><th className="py-2">For</th><th className="py-2">Qty</th><th className="py-2 text-right">Line</th></tr></thead>
              <tbody className="divide-y divide-line">
                {order.items.map((i) => (
                  <tr key={i.id}>
                    <td className="py-2">
                      <span className="font-semibold">{i.treeName}</span> <span className="text-muted" lang="mr">({i.treeNameMr})</span><br />
                      {i.nakshatraName} #{i.nakshatraNumber} · <i>{i.botanicalName}</i><br />
                      <span className="text-xs text-muted">{i.sku}</span>
                    </td>
                    <td className="py-2">{i.recipientName ?? <span className="text-muted">—</span>}</td>
                    <td className="py-2">{i.quantity}</td>
                    <td className="py-2 text-right">{formatInr(i.lineTotalPaise)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatInr(order.subtotalPaise)}</dd></div>
              <div className="flex justify-between"><dt>Delivery</dt><dd>{formatInr(order.deliveryPaise)}</dd></div>
              <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatInr(order.totalPaise)}</dd></div>
              {order.refundAmountPaise != null ? <div className="flex justify-between text-danger"><dt>Refunded ({order.refundReference})</dt><dd>{formatInr(order.refundAmountPaise)}</dd></div> : null}
            </dl>
          </Card>

          <div className="grid gap-6 sm:grid-cols-2">
            <Card className="p-5 text-sm">
              <h2 className="mb-2 text-lg">Customer</h2>
              <p className="font-semibold">{order.customerName}</p>
              <p><a href={`mailto:${order.email}`} className="text-forest underline">{order.email}</a></p>
              <p><a href={`tel:+91${order.phone}`} className="text-forest underline">+91 {order.phone}</a></p>
              <p className="mt-2 text-muted">Terms accepted {dateTime.format(order.termsAcceptedAt)}</p>
            </Card>
            <Card className="p-5 text-sm">
              <h2 className="mb-2 text-lg">Delivery address</h2>
              <address className="not-italic">
                {order.addressLine1}<br />
                {order.addressLine2 ? <>{order.addressLine2}<br /></> : null}
                {order.locality}<br />
                {order.city}, {order.state} {order.pinCode}<br />India
              </address>
              {order.trackingNumber ? <p className="mt-2">Tracking: {order.courierName} · {order.trackingNumber}</p> : null}
            </Card>
          </div>

          <Card className="p-5">
            <h2 className="mb-3 text-lg">Payments</h2>
            {order.payments.length === 0 ? <p className="text-sm text-muted">No payment records.</p> : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[36rem] text-left text-sm">
                  <thead className="text-muted"><tr><th className="py-2">Gateway order</th><th className="py-2">Payment</th><th className="py-2">Amount</th><th className="py-2">Status</th><th className="py-2">Signature</th></tr></thead>
                  <tbody className="divide-y divide-line">
                    {order.payments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2 font-mono text-xs">{p.gatewayOrderId}</td>
                        <td className="py-2 font-mono text-xs">{p.gatewayPaymentId ?? "—"}{p.method ? <span className="block font-sans text-muted">{p.method}</span> : null}</td>
                        <td className="py-2">{formatInr(p.amountPaise)}</td>
                        <td className="py-2"><PaymentStatusBadge status={p.status} />{p.errorDescription ? <span className="mt-1 block text-xs text-danger">{p.errorCode}: {p.errorDescription}</span> : null}</td>
                        <td className="py-2">{p.signatureVerified ? "Verified" : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 text-lg">Activity</h2>
            <ol className="space-y-3 text-sm">
              {order.activities.map((a) => (
                <li key={a.id} className="border-l-2 border-sage pl-3">
                  <p><Badge tone="neutral" className="mr-2">{a.kind}</Badge>{a.message}</p>
                  <p className="text-xs text-muted">{dateTime.format(a.createdAt)}{a.actorEmail ? ` · ${a.actorEmail}` : ""}</p>
                </li>
              ))}
            </ol>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 text-lg">Email log</h2>
            {order.emails.length === 0 ? <p className="text-sm text-muted">No emails attempted.</p> : (
              <ul className="space-y-2 text-sm">
                {order.emails.map((e) => (
                  <li key={e.id} className="flex flex-wrap gap-2">
                    <Badge tone={e.status === "SENT" ? "forest" : e.status === "FAILED" ? "danger" : "neutral"}>{e.status}</Badge>
                    <span>{e.template}</span>
                    <span className="text-muted">{dateTime.format(e.createdAt)}</span>
                    {e.error ? <span className="w-full text-xs text-danger">{e.error}</span> : null}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <aside>
          <OrderActions
            orderId={order.id}
            allowed={allowedAdminTransitions(order.status)}
            totalPaise={order.totalPaise}
            tracking={{ courierName: order.courierName, trackingNumber: order.trackingNumber, trackingUrl: order.trackingUrl }}
          />
        </aside>
      </div>
    </div>
  );
}
