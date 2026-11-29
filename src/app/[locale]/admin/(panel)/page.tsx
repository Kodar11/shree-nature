import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/page-guard";
import { getDashboardMetrics } from "@/lib/services/admin";
import { formatInr } from "@/lib/pricing";
import { ORDER_STATUSES } from "@/lib/orders/status";
import { orderStatusLabel } from "@/lib/orders/labels";
import { db } from "@/lib/db";
import { Card } from "@/components/ui/primitives";
import { ModeTabs } from "@/components/admin/ui";

export default async function AdminDashboard({ searchParams }: PageProps<"/[locale]/admin">) {
  await requireAdminPage();
  const sp = await searchParams;
  const mode = sp.mode === "LIVE" ? "LIVE" : "TEST";
  const [m, openInquiries] = await Promise.all([
    getDashboardMetrics(mode),
    db().contactInquiry.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
  ]);

  const cards = [
    { label: "Total orders", value: m.total, href: `/admin/orders?mode=${mode}` },
    { label: "Collected (captured payments)", value: formatInr(m.collectedPaise), href: null },
    { label: "Refunds recorded", value: formatInr(m.refundedPaise), href: null },
    { label: "Open inquiries", value: openInquiries, href: "/admin/inquiries" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Dashboard</h1>
        <ModeTabs mode={mode} basePath="/admin" />
      </div>
      {mode === "TEST" ? (
        <p className="rounded-xl bg-gold-100 px-4 py-2 text-sm text-gold-700">Showing TEST-mode orders and payments only. Live figures are kept separately.</p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className="p-5">
            <p className="text-sm text-muted">{c.label}</p>
            <p className="mt-1 font-serif text-3xl text-forest">{c.href ? <Link href={c.href} className="hover:underline">{c.value}</Link> : c.value}</p>
          </Card>
        ))}
      </div>
      <section>
        <h2 className="mb-3 text-xl">Orders by status</h2>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {ORDER_STATUSES.map((s) => (
            <Link key={s} href={`/admin/orders?mode=${mode}&status=${s}`} className="rounded-2xl border border-line bg-white p-4 hover:border-forest/40">
              <p className="text-sm text-muted">{orderStatusLabel(s)}</p>
              <p className="font-serif text-2xl text-forest">{m.counts[s]}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
