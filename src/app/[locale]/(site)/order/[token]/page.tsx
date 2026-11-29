import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { CheckCircle2, Clock, Truck, XCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { formatInr } from "@/lib/pricing";
import { orderStatusLabel, paymentStatusLabel } from "@/lib/orders/labels";
import { Badge, Callout, Card } from "@/components/ui/primitives";
import { AutoRefresh } from "@/components/checkout/auto-refresh";

export const metadata: Metadata = { robots: { index: false, follow: false } };

async function OrderStatus({ params }: { params: PageProps<"/[locale]/order/[token]">["params"] }) {
  const { token } = await params;
  const locale = (await rootLocale()) === "mr" ? "mr" : "en";
  const t = await getTranslations("order");
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) notFound();

  const order = await db().order.findUnique({
    where: { publicToken: token },
    include: { items: true },
  });
  if (!order) notFound();

  const paid = ["PAID", "PROCESSING", "DISPATCHED", "DELIVERED"].includes(order.status);
  const failed = order.paymentStatus === "FAILED" && !paid;
  const awaiting = !paid && !failed && order.status === "AWAITING_PAYMENT";

  return (
    <div className="mx-auto max-w-3xl">
      {awaiting ? <AutoRefresh /> : null}
      <div className="mb-8 text-center">
        {paid ? <CheckCircle2 className="mx-auto size-14 text-forest-600" aria-hidden /> : failed ? <XCircle className="mx-auto size-14 text-danger" aria-hidden /> : <Clock className="mx-auto size-14 text-gold-700" aria-hidden />}
        {paid ? <p className="mt-3 font-serif text-2xl text-forest">{t("thanks")}</p> : null}
        <h1 className="mt-2 text-3xl sm:text-4xl">{t("title", { number: order.orderNumber })}</h1>
        <p className="mt-3 text-muted" aria-live="polite">
          {paid ? t("paidText", { email: order.email }) : failed ? t("failedText") : t("awaitingText")}
        </p>
      </div>

      <Card className="divide-y divide-line">
        <div className="flex flex-wrap gap-6 p-5">
          <div><p className="text-sm text-muted">{t("status")}</p><Badge tone={paid ? "forest" : "gold"} className="mt-1">{orderStatusLabel(order.status, locale)}</Badge></div>
          <div><p className="text-sm text-muted">{t("payment")}</p><Badge tone={failed ? "danger" : "sage"} className="mt-1">{paymentStatusLabel(order.paymentStatus, locale)}</Badge></div>
          {order.mode === "TEST" ? <Badge tone="outline" className="self-end">TEST</Badge> : null}
        </div>
        <div className="p-5">
          <p className="mb-3 font-semibold text-forest">{t("items")}</p>
          <ul className="space-y-2">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4">
                <span>
                  {locale === "mr" ? i.treeNameMr : i.treeName} — {locale === "mr" ? i.nakshatraNameMr : i.nakshatraName}
                  {i.recipientName ? <span className="text-muted"> · {i.recipientName}</span> : null}
                  <span className="text-muted"> × {i.quantity}</span>
                </span>
                <span className="shrink-0">{formatInr(i.lineTotalPaise, locale)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex justify-between border-t border-line pt-3 font-semibold"><span>Total</span><span>{formatInr(order.totalPaise, locale)}</span></p>
        </div>
        <div className="p-5">
          <p className="mb-1 font-semibold text-forest">{t("deliverTo")}</p>
          <p className="text-[0.97rem]">{order.customerName}<br />{order.city}, {order.state} {order.pinCode}</p>
        </div>
        {order.trackingNumber ? (
          <div className="p-5">
            <p className="mb-1 flex items-center gap-2 font-semibold text-forest"><Truck className="size-4" aria-hidden /> {t("tracking")}</p>
            <p>{order.courierName} · {order.trackingNumber}</p>
            {order.trackingUrl ? <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="text-forest underline">{t("trackLink")}</a> : null}
          </div>
        ) : null}
      </Card>
      <Callout className="mt-6">
        {t("help")} <Link href="/contact" className="font-semibold underline">→</Link>
      </Callout>
    </div>
  );
}

export default function OrderPage({ params }: PageProps<"/[locale]/order/[token]">) {
  return (
    <div className="container-page py-12 sm:py-16">
      <Suspense fallback={<p className="text-center text-muted">…</p>}>
        <OrderStatus params={params} />
      </Suspense>
    </div>
  );
}
