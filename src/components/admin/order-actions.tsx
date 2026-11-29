"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Card } from "@/components/ui/primitives";
import type { OrderStatus } from "@/lib/orders/status";
import { orderStatusLabel } from "@/lib/orders/labels";
import { ORDER_EMAIL_TEMPLATES } from "@/emails/order-email";

async function post(path: string, body: unknown) {
  const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, data };
}

function useAction(orderId: string) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  async function run(action: string, data: unknown, success: string) {
    setBusy(true);
    const r = await post(`/api/admin/orders/${orderId}`, { action, data });
    setBusy(false);
    if (r.ok) {
      if (action === "resend" && !r.data.ok) toast.error(`Email not sent: ${r.data.email?.error ?? r.data.email?.status}`);
      else toast.success(success);
      router.refresh();
      return true;
    }
    toast.error(r.data.message ?? r.data.error ?? "Action failed");
    return false;
  }
  return { busy, run };
}

export function OrderActions({ orderId, allowed, totalPaise, tracking }: {
  orderId: string;
  allowed: OrderStatus[];
  totalPaise: number;
  tracking: { courierName: string | null; trackingNumber: string | null; trackingUrl: string | null };
}) {
  const { busy, run } = useAction(orderId);
  const [status, setStatus] = React.useState<string>("");
  const [notify, setNotify] = React.useState(true);
  const [statusNote, setStatusNote] = React.useState("");
  const [note, setNote] = React.useState("");
  const [template, setTemplate] = React.useState<string>(ORDER_EMAIL_TEMPLATES[0]);
  const refundable = allowed.filter((s) => s === "REFUNDED" || s === "PARTIALLY_REFUNDED");

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <h2 className="mb-3 text-lg">Update status</h2>
        {allowed.filter((s) => s !== "REFUNDED" && s !== "PARTIALLY_REFUNDED").length === 0 ? (
          <p className="text-sm text-muted">No manual status changes available from here.</p>
        ) : (
          <form
            className="space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!status) return;
              if (await run("status", { status, notify, note: statusNote || undefined }, `Status updated to ${status}`)) {
                setStatus("");
                setStatusNote("");
              }
            }}
          >
            <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="New status">
              <option value="">Choose new status…</option>
              {allowed.filter((s) => s !== "REFUNDED" && s !== "PARTIALLY_REFUNDED").map((s) => <option key={s} value={s}>{orderStatusLabel(s)}</option>)}
            </Select>
            <Input value={statusNote} onChange={(e) => setStatusNote(e.target.value)} placeholder="Optional note" aria-label="Status note" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="size-4 accent-[var(--color-forest)]" /> Email the customer
            </label>
            <Button type="submit" size="sm" disabled={busy || !status}>Update</Button>
          </form>
        )}
      </Card>

      <Card className="p-5">
        <h2 className="mb-3 text-lg">Courier & tracking</h2>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            void run("tracking", { courierName: f.get("courierName"), trackingNumber: f.get("trackingNumber"), trackingUrl: f.get("trackingUrl") }, "Tracking saved");
          }}
        >
          <Field label="Courier" htmlFor="courierName"><Input id="courierName" name="courierName" defaultValue={tracking.courierName ?? ""} required /></Field>
          <Field label="Tracking number" htmlFor="trackingNumber"><Input id="trackingNumber" name="trackingNumber" defaultValue={tracking.trackingNumber ?? ""} required /></Field>
          <Field label="Tracking URL (https)" htmlFor="trackingUrl"><Input id="trackingUrl" name="trackingUrl" type="url" defaultValue={tracking.trackingUrl ?? ""} /></Field>
          <Button type="submit" size="sm" disabled={busy}>Save tracking</Button>
          <p className="text-xs text-muted">Then set status to Dispatched to email the customer with these details.</p>
        </form>
      </Card>

      {refundable.length ? (
        <Card className="p-5">
          <h2 className="mb-3 text-lg">Record a refund</h2>
          <p className="mb-3 text-sm text-muted">Process the refund in the Razorpay dashboard first, then record it here.</p>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const rupees = Number(f.get("amount"));
              const amountPaise = Math.round(rupees * 100);
              void run("refund", { amountPaise, reference: f.get("reference"), partial: amountPaise < totalPaise }, "Refund recorded");
            }}
          >
            <Field label="Amount (₹)" htmlFor="amount"><Input id="amount" name="amount" type="number" min="1" step="0.01" max={totalPaise / 100} defaultValue={totalPaise / 100} required /></Field>
            <Field label="Razorpay refund reference" htmlFor="reference"><Input id="reference" name="reference" required /></Field>
            <Button type="submit" size="sm" variant="danger" disabled={busy}>Record refund</Button>
          </form>
        </Card>
      ) : null}

      <Card className="p-5">
        <h2 className="mb-3 text-lg">Internal note</h2>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (note.trim() && (await run("note", { message: note }, "Note added"))) setNote("");
          }}
        >
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} className="min-h-24" aria-label="Note" />
          <Button type="submit" size="sm" disabled={busy || !note.trim()}>Add note</Button>
        </form>
      </Card>

      <Card className="p-5">
        <h2 className="mb-3 text-lg">Resend email</h2>
        <div className="flex gap-2">
          <Select value={template} onChange={(e) => setTemplate(e.target.value)} aria-label="Template">
            {ORDER_EMAIL_TEMPLATES.map((t) => <option key={t} value={t}>{t.replace(/_/g, " ")}</option>)}
          </Select>
          <Button size="sm" variant="secondary" className="h-12" disabled={busy} onClick={() => run("resend", { template }, "Email sent")}>Send</Button>
        </div>
      </Card>
    </div>
  );
}
