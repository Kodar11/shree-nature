"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, Textarea } from "@/components/ui/form";

type Status = "OPEN" | "IN_PROGRESS" | "RESOLVED";

export function InquiryActions({ id, status }: { id: string; status: Status }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [next, setNext] = React.useState<string>(status);
  const [note, setNote] = React.useState("");

  async function run(action: "status" | "note", data: unknown, ok: string) {
    setBusy(true);
    let res: Response | null = null;
    try {
      res = await fetch(`/api/admin/inquiries/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, data }) });
    } catch {
      /* network error handled below */
    }
    setBusy(false);
    if (res?.ok) {
      toast.success(ok);
      router.refresh();
      return true;
    }
    if (res?.status === 401) {
      toast.error("Your session has ended — please sign in again");
      router.replace("/admin/login");
      return false;
    }
    toast.error(res ? "Action failed" : "Network error — check your connection");
    return false;
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-line bg-white p-5">
        <h2 className="mb-3 font-sans text-[0.95rem] font-semibold text-charcoal">Status</h2>
        {status !== "RESOLVED" ? (
          <Button className="mb-3 w-full" disabled={busy} onClick={() => run("status", { status: "RESOLVED" }, "Marked as resolved")}>
            <CheckCircle2 aria-hidden /> Mark as resolved
          </Button>
        ) : null}
        <div className="flex gap-2">
          <Select value={next} onChange={(e) => setNext(e.target.value)} aria-label="Status">
            <option value="OPEN">New</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="RESOLVED">Resolved</option>
          </Select>
          <Button className="h-12" size="sm" variant="secondary" disabled={busy || next === status} onClick={() => run("status", { status: next }, "Status updated")}>Save</Button>
        </div>
      </section>
      <section className="rounded-2xl border border-line bg-white p-5">
        <h2 className="mb-3 font-sans text-[0.95rem] font-semibold text-charcoal">Internal note</h2>
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} className="min-h-20" aria-label="Note" placeholder="e.g. Called the customer, will send photos" maxLength={2000} />
        <Button className="mt-3" size="sm" variant="secondary" disabled={busy || !note.trim()} onClick={async () => { if (await run("note", { message: note }, "Note added")) setNote(""); }}>
          Add note
        </Button>
      </section>
    </div>
  );
}
