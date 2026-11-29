import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import type { OrderStatus, PaymentStatus } from "@/lib/orders/status";
import { orderStatusLabel, paymentStatusLabel } from "@/lib/orders/labels";
import { cn } from "@/lib/utils";

const ORDER_TONE: Record<OrderStatus, "forest" | "sage" | "gold" | "danger" | "neutral" | "outline"> = {
  NEW: "outline",
  AWAITING_PAYMENT: "outline",
  PAID: "gold",
  PROCESSING: "sage",
  DISPATCHED: "sage",
  DELIVERED: "forest",
  CANCELLED: "danger",
  REFUNDED: "neutral",
  PARTIALLY_REFUNDED: "neutral",
};

/** Plain-language hint shown next to the status: what the owner should do next. */
export const ORDER_NEXT_STEP: Partial<Record<OrderStatus, string>> = {
  PAID: "Ready to pack",
  PROCESSING: "Being packed — add tracking, then dispatch",
  DISPATCHED: "On the way to the customer",
  AWAITING_PAYMENT: "Customer hasn't paid yet",
  NEW: "Checkout not completed",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={ORDER_TONE[status]}>{orderStatusLabel(status)}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const tone = status === "CAPTURED" ? "forest" : status === "FAILED" ? "danger" : status === "AUTHORIZED" ? "sage" : "neutral";
  return <Badge tone={tone}>{paymentStatusLabel(status)}</Badge>;
}

export const INQUIRY_LABEL = { OPEN: "New", IN_PROGRESS: "In progress", RESOLVED: "Resolved" } as const;

export function InquiryStatusBadge({ status }: { status: keyof typeof INQUIRY_LABEL }) {
  return <Badge tone={status === "RESOLVED" ? "neutral" : status === "OPEN" ? "gold" : "sage"}>{INQUIRY_LABEL[status]}</Badge>;
}

export function ModeTabs({ mode, basePath, extra = "" }: { mode: "TEST" | "LIVE"; basePath: string; extra?: string }) {
  return (
    <div className="inline-flex rounded-full border border-line bg-white p-1" role="group" aria-label="Payment mode">
      {(["TEST", "LIVE"] as const).map((m) => (
        <Link
          key={m}
          href={`${basePath}?mode=${m}${extra}`}
          aria-current={mode === m ? "page" : undefined}
          className={cn(
            "flex items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-semibold transition-colors",
            mode === m ? (m === "LIVE" ? "bg-forest text-cream" : "bg-gold-100 text-gold-700") : "text-muted hover:text-forest",
          )}
        >
          <span aria-hidden className={cn("size-1.5 rounded-full", m === "LIVE" ? "bg-sage" : "bg-gold")} />
          {m === "TEST" ? "Test" : "Live"}
        </Link>
      ))}
    </div>
  );
}

export function PageHeader({ title, subtitle, children }: { title: React.ReactNode; subtitle?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[1.75rem] leading-tight">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </div>
  );
}

export function TestModeNotice() {
  return (
    <p className="rounded-xl border border-gold/40 bg-gold-100/70 px-4 py-2.5 text-sm text-gold-700">
      You are viewing <strong>test-mode</strong> data (demo payments). Switch to <strong>Live</strong> to see real orders.
    </p>
  );
}

/** A card with a title row, used for every content block in the admin. */
export function Panel({ title, action, children, className, bodyClassName }: {
  title?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("overflow-hidden rounded-2xl border border-line bg-white", className)}>
      {title ? (
        <div className="flex items-center justify-between gap-3 border-b border-line/70 px-5 py-3.5">
          <h2 className="font-sans text-[0.95rem] font-semibold text-charcoal">{title}</h2>
          {action}
        </div>
      ) : null}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function StatCard({ label, value, hint, href, icon: Icon, emphasis = false }: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  href?: string;
  icon?: LucideIcon;
  emphasis?: boolean;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted">{label}</p>
        {Icon ? (
          <span className={cn("grid size-8 place-items-center rounded-full", emphasis ? "bg-gold-100 text-gold-700" : "bg-sage-100 text-forest")}>
            <Icon className="size-4" aria-hidden />
          </span>
        ) : null}
      </div>
      <p className="mt-2 font-serif text-3xl text-forest">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </>
  );
  const cls = cn(
    "block rounded-2xl border bg-white p-4 transition-colors",
    emphasis ? "border-gold/50" : "border-line",
    href && "hover:border-forest/40 hover:bg-cream-50",
  );
  return href ? <Link href={href} className={cls}>{body}</Link> : <div className={cls}>{body}</div>;
}

/** Pill filters with counts (status filters for lists). */
export function FilterChips({ items, label }: {
  label: string;
  items: { href: string; label: string; count?: number; active: boolean }[];
}) {
  return (
    <nav aria-label={label} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={i.active ? "page" : undefined}
          className={cn(
            "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors",
            i.active ? "border-forest bg-forest text-cream" : "border-line bg-white text-charcoal hover:border-forest/40",
          )}
        >
          {i.label}
          {i.count !== undefined ? (
            <span className={cn("rounded-full px-1.5 text-xs tabular-nums", i.active ? "bg-white/20" : "bg-cream-200 text-muted")}>{i.count}</span>
          ) : null}
        </Link>
      ))}
    </nav>
  );
}

export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-sage-100 text-forest"><Icon className="size-5" aria-hidden /></span>
      <p className="mt-3 font-semibold text-charcoal">{title}</p>
      {children ? <p className="mt-1 max-w-sm text-sm text-muted">{children}</p> : null}
    </div>
  );
}

/** Label/value row for detail panels. */
export function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-3 py-1.5 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

export const dateTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
export const dateOnly = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

/** "5 min ago", "3 h ago", "2 days ago". `now` is passed in so callers control when time is read. */
export function timeAgo(date: Date, now: number): string {
  const s = Math.max(0, Math.round((now - date.getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} day${d === 1 ? "" : "s"} ago`;
  return dateOnly.format(date);
}

export function kitCount(items: { quantity: number }[]) {
  return items.reduce((s, i) => s + i.quantity, 0);
}

/**
 * Current time for "x ago" labels. Only call after request data has been read
 * (admin pages are always dynamic), never in prerendered code.
 */
export function requestTime(): number {
  return Date.now();
}
