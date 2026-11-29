import Link from "next/link";
import { Badge } from "@/components/ui/primitives";
import type { OrderStatus, PaymentStatus } from "@/lib/orders/status";
import { orderStatusLabel, paymentStatusLabel } from "@/lib/orders/labels";
import { cn } from "@/lib/utils";

const ORDER_TONE: Record<OrderStatus, "forest" | "sage" | "gold" | "danger" | "neutral" | "outline"> = {
  NEW: "outline",
  AWAITING_PAYMENT: "gold",
  PAID: "forest",
  PROCESSING: "sage",
  DISPATCHED: "sage",
  DELIVERED: "forest",
  CANCELLED: "danger",
  REFUNDED: "neutral",
  PARTIALLY_REFUNDED: "neutral",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={ORDER_TONE[status]}>{orderStatusLabel(status)}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const tone = status === "CAPTURED" ? "forest" : status === "FAILED" ? "danger" : status === "AUTHORIZED" ? "sage" : "neutral";
  return <Badge tone={tone}>{paymentStatusLabel(status)}</Badge>;
}

export function ModeTabs({ mode, basePath, extra = "" }: { mode: "TEST" | "LIVE"; basePath: string; extra?: string }) {
  return (
    <div className="inline-flex rounded-full bg-forest/5 p-1" role="group" aria-label="Payment mode">
      {(["TEST", "LIVE"] as const).map((m) => (
        <Link
          key={m}
          href={`${basePath}?mode=${m}${extra}`}
          aria-current={mode === m ? "page" : undefined}
          className={cn("rounded-full px-4 py-1.5 text-sm font-semibold", mode === m ? "bg-forest text-cream" : "text-forest hover:bg-forest/10")}
        >
          {m === "TEST" ? "Test mode" : "Live mode"}
        </Link>
      ))}
    </div>
  );
}

export const dateTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
