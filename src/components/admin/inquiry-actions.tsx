"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, Textarea } from "@/components/ui/form";
import { Card } from "@/components/ui/primitives";

export function InquiryActions({ id, status }: { id: string; status: "OPEN" | "IN_PROGRESS" | "RESOLVED" }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [next, setNext] = React.useState<string>(status);
  const [note, setNote] = React.useState("");

  async function run(action: "status" | "note", data: unknown, ok: string) {
    setBusy(true);
    const res = await fetch(`/api/admin/inquiries/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, data }) });
    setBusy(false);
    if (res.ok) {
      toast.success(ok);
      router.refresh();
      return true;
    }
    toast.error("Action failed");
    return false;
  }

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <h2 className="mb-3 text-lg">Status</h2>
        <div className="flex gap-2">
          <Select value={next} onChange={(e) => setNext(e.target.value)} aria-label="Status">
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="RESOLVED">Resolved</option>
          </Select>
          <Button className="h-12" size="sm" disabled={busy || next === status} onClick={() => run("status", { status: next }, "Status updated")}>Save</Button>
        </div>
      </Card>
      <Card className="p-5">
        <h2 className="mb-3 text-lg">Internal note</h2>
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} className="min-h-24" aria-label="Note" />
        <Button className="mt-3" size="sm" disabled={busy || !note.trim()} onClick={async () => { if (await run("note", { message: note }, "Note added")) setNote(""); }}>Add note</Button>
      </Card>
    </div>
  );
}
