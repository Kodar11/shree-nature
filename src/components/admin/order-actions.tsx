"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, ChevronDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import type { OrderStatus } from "@/lib/orders/status";
import { orderStatusLabel } from "@/lib/orders/labels";
import { ORDER_EMAIL_TEMPLATES } from "@/emails/order-email";
import { cn } from "@/lib/utils";

async function post(path: string, body: unknown) {
  try {
    const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: { message: "Network error — check your connection" } };
  }
}

function useAction(orderId: string) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);
  async function run(action: string, data: unknown, success: string) {
    setBusy(action);
    const r = await post(`/api/admin/orders/${orderId}`, { action, data });
    setBusy(null);
    if (r.ok) {
      if (action === "resend" && !r.data.ok) toast.error(`Email not sent: ${r.data.email?.error ?? r.data.email?.status}`);
      else toast.success(success);
      router.refresh();
      return true;
    }
    if (r.status === 401) {
      toast.error("Your session has ended — please sign in again");
      router.replace("/admin/login");
      return false;
    }
    toast.error(r.data.message ?? (r.data.error === "validation_error" ? "Please check the form fields" : "Action failed"));
    return false;
  }
  return { busy, run };
}

/** The natural next step in the fulfilment flow, offered as one button. */
const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string; help: string }>> = {
  PAID: { to: "PROCESSING", label: "Start packing", help: "Moves the order to Processing." },
  PROCESSING: { to: "DISPATCHED", label: "Mark as dispatched", help: "Save the courier and tracking number first so the email includes them." },
  DISPATCHED: { to: "DELIVERED", label: "Mark as delivered", help: "Confirms the kit reached the customer." },
};

function Section({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-line bg-white p-5", className)}>
      <h2 className="mb-3 font-sans text-[0.95rem] font-semibold text-charcoal">{title}</h2>
      {children}
    </section>
  );
}

function Collapsible({ title, children, tone = "default" }: { title: string; children: React.ReactNode; tone?: "default" | "danger" }) {
  return (
    <details className="group rounded-2xl border border-line bg-white">
      <summary className={cn("flex cursor-pointer list-none items-center justify-between px-5 py-3.5 text-[0.95rem] font-semibold", tone === "danger" ? "text-danger" : "text-charcoal")}>
        {title}
        <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="border-t border-line/70 p-5">{children}</div>
    </details>
  );
}

export function OrderActions({ orderId, status, allowed, totalPaise, tracking }: {
  orderId: string;
  status: OrderStatus;
  allowed: OrderStatus[];
  totalPaise: number;
  tracking: { courierName: string | null; trackingNumber: string | null; trackingUrl: string | null };
}) {
  const { busy, run } = useAction(orderId);
  const [next, setNext] = React.useState<string>("");
  const [notify, setNotify] = React.useState(true);
  const [statusNote, setStatusNote] = React.useState("");
  const [note, setNote] = React.useState("");
  const [template, setTemplate] = React.useState<string>(ORDER_EMAIL_TEMPLATES[0]);
  const refundable = allowed.some((s) => s === "REFUNDED" || s === "PARTIALLY_REFUNDED");
  const manual = allowed.filter((s) => s !== "REFUNDED" && s !== "PARTIALLY_REFUNDED");
  const step = NEXT[status];
  const showStep = step && allowed.includes(step.to);
  const needsTracking = step?.to === "DISPATCHED" && !tracking.trackingNumber;

  return (
    <div className="space-y-4">
      {showStep ? (
        <section className="rounded-2xl border border-gold/50 bg-gold-100/40 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">Next step</p>
          <p className="mt-1 text-sm text-charcoal/80">{step.help}</p>
          {needsTracking ? <p className="mt-2 text-sm font-medium text-danger">No tracking number saved yet.</p> : null}
          <Button
            className="mt-3 w-full"
            disabled={busy !== null}
            onClick={() => run("status", { status: step.to, notify }, `Order moved to ${orderStatusLabel(step.to)}`)}
          >
            {busy === "status" ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {step.label} <ArrowRight aria-hidden />
          </Button>
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="size-4 accent-[var(--color-forest)]" />
            Email the customer about this
          </label>
        </section>
      ) : null}

      <Section title="Courier & tracking">
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            void run("tracking", { courierName: f.get("courierName"), trackingNumber: f.get("trackingNumber"), trackingUrl: f.get("trackingUrl") }, "Tracking saved");
          }}
        >
          <Field label="Courier" htmlFor="courierName"><Input id="courierName" name="courierName" defaultValue={tracking.courierName ?? ""} placeholder="e.g. India Post" maxLength={80} required /></Field>
          <Field label="Tracking number" htmlFor="trackingNumber"><Input id="trackingNumber" name="trackingNumber" defaultValue={tracking.trackingNumber ?? ""} maxLength={80} required /></Field>
          <Field label="Tracking link (optional, https)" htmlFor="trackingUrl"><Input id="trackingUrl" name="trackingUrl" type="url" defaultValue={tracking.trackingUrl ?? ""} placeholder="https://" /></Field>
          <Button type="submit" size="sm" variant="secondary" disabled={busy !== null}>Save tracking</Button>
        </form>
      </Section>

      <Section title="Internal note">
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (note.trim() && (await run("note", { message: note }, "Note added"))) setNote("");
          }}
        >
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} className="min-h-20" aria-label="Note" placeholder="Only visible to admins" maxLength={2000} />
          <Button type="submit" size="sm" variant="secondary" disabled={busy !== null || !note.trim()}>Add note</Button>
        </form>
      </Section>

      {manual.length ? (
        <Collapsible title="Change status manually">
          <form
            className="space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!next) return;
              if (next === "CANCELLED" && !window.confirm("Cancel this order? This cannot be undone.")) return;
              if (await run("status", { status: next, notify, note: statusNote || undefined }, `Status updated to ${orderStatusLabel(next as OrderStatus)}`)) {
                setNext("");
                setStatusNote("");
              }
            }}
          >
            <Select value={next} onChange={(e) => setNext(e.target.value)} aria-label="New status">
              <option value="">Choose new status…</option>
              {manual.map((s) => <option key={s} value={s}>{orderStatusLabel(s)}</option>)}
            </Select>
            <Input value={statusNote} onChange={(e) => setStatusNote(e.target.value)} placeholder="Reason / note (optional)" aria-label="Status note" maxLength={1000} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="size-4 accent-[var(--color-forest)]" /> Email the customer
            </label>
            <Button type="submit" size="sm" disabled={busy !== null || !next}>Update</Button>
          </form>
        </Collapsible>
      ) : null}

      <Collapsible title="Resend an email">
        <div className="flex gap-2">
          <Select value={template} onChange={(e) => setTemplate(e.target.value)} aria-label="Email template">
            {ORDER_EMAIL_TEMPLATES.map((t) => <option key={t} value={t}>{t.replace(/_/g, " ")}</option>)}
          </Select>
          <Button size="sm" variant="secondary" className="h-12" disabled={busy !== null} onClick={() => run("resend", { template }, "Email sent")}>Send</Button>
        </div>
      </Collapsible>

      {refundable ? (
        <Collapsible title="Record a refund" tone="danger">
          <p className="mb-3 text-sm text-muted">Process the refund in the Razorpay dashboard first, then record it here. The customer is emailed.</p>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const amountPaise = Math.round(Number(f.get("amount")) * 100);
              if (!window.confirm(`Record a refund of ₹${(amountPaise / 100).toFixed(2)}? The customer will be emailed.`)) return;
              void run("refund", { amountPaise, reference: f.get("reference"), partial: amountPaise < totalPaise }, "Refund recorded");
            }}
          >
            <Field label="Amount (₹)" htmlFor="amount"><Input id="amount" name="amount" type="number" min="1" step="0.01" max={totalPaise / 100} defaultValue={totalPaise / 100} required /></Field>
            <Field label="Razorpay refund reference" htmlFor="reference"><Input id="reference" name="reference" placeholder="rfnd_…" maxLength={120} required /></Field>
            <Button type="submit" size="sm" variant="danger" disabled={busy !== null}>Record refund</Button>
          </form>
        </Collapsible>
      ) : null}
    </div>
  );
}
