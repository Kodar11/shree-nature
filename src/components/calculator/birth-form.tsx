"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Loader2, Lock, MoonStar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { Callout } from "@/components/ui/primitives";
import type { CalcOutcome } from "./types";

/**
 * Birth-details form. All values live in component state only — nothing is
 * persisted, logged, put in the URL or sent over the network. The
 * astronomy code is loaded on demand and runs locally.
 */
/** Today's date in the visitor's local calendar (not UTC — that's a day behind before 05:30 IST). */
function localToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function BirthForm({
  onResult,
  idPrefix = "birth",
  compact = false,
  clearOnResult = false,
}: {
  onResult: (outcome: CalcOutcome) => void;
  idPrefix?: string;
  compact?: boolean;
  clearOnResult?: boolean;
}) {
  const t = useTranslations("calculator");
  const [date, setDate] = React.useState("");
  const [time, setTime] = React.useState("");
  const [unknownTime, setUnknownTime] = React.useState(false);
  const [place, setPlace] = React.useState<"india" | "outside">("india");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  // Computed after mount so the static shell doesn't bake in a build-time date.
  const [today, setToday] = React.useState<string | undefined>(undefined);
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only value
    setToday(localToday());
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const today = localToday();
    if (!date) return setError(t("errorDate"));
    if (date < "1900-01-01" || date > today) return setError(t("errorRange"));
    if (!unknownTime && !time) return setError(t("errorTime"));
    setBusy(true);
    try {
      const { calculateNakshatra } = await import("@/lib/calculator/nakshatra");
      const result = calculateNakshatra({ date, time: unknownTime ? undefined : time });
      onResult(
        result.kind === "exact"
          ? { kind: "exact", number: result.number, pada: result.pada, nearBoundary: result.nearBoundary }
          : result,
      );
      if (clearOnResult) {
        setDate("");
        setTime("");
        setUnknownTime(false);
      }
    } catch {
      setError(t("errorGeneric"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5" autoComplete="off">
      <div className={compact ? "grid gap-4 sm:grid-cols-2" : "grid gap-5 sm:grid-cols-2"}>
        <Field label={t("dateLabel")} htmlFor={`${idPrefix}-date`}>
          <Input id={`${idPrefix}-date`} type="date" min="1900-01-01" max={today} value={date} onChange={(e) => setDate(e.target.value)} required />
        </Field>
        <Field label={t("timeLabel")} htmlFor={`${idPrefix}-time`} hint={!compact ? t("timeHint") : undefined}>
          <Input id={`${idPrefix}-time`} type="time" value={time} disabled={unknownTime} onChange={(e) => setTime(e.target.value)} />
        </Field>
      </div>
      <p className="-mt-2 text-sm text-muted">{t("timeWhy")}</p>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.97rem]">
        <input type="checkbox" className="size-5 accent-[var(--color-forest)]" checked={unknownTime} onChange={(e) => setUnknownTime(e.target.checked)} />
        {t("timeUnknown")}
      </label>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold text-forest">{t("placeLabel")}</legend>
        <div className="flex flex-wrap gap-2">
          {(["india", "outside"] as const).map((p) => (
            <label
              key={p}
              className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[0.95rem] ${place === p ? "border-forest bg-forest/5 font-semibold text-forest" : "border-line bg-white"}`}
            >
              <input type="radio" name={`${idPrefix}-place`} value={p} checked={place === p} onChange={() => setPlace(p)} className="sr-only" />
              {p === "india" ? t("placeIndia") : t("placeOutside")}
            </label>
          ))}
        </div>
        {!compact && place === "india" ? <p className="mt-1.5 text-sm text-muted">{t("placeHint")}</p> : null}
      </fieldset>

      {place === "outside" ? (
        <Callout tone="gold">{t("outsideIndia")}</Callout>
      ) : (
        <>
          {error ? (
            <p role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
              {error}
            </p>
          ) : null}
          <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={busy}>
            {busy ? <Loader2 className="animate-spin" aria-hidden /> : <MoonStar aria-hidden />}
            {busy ? t("calculating") : t("submit")}
          </Button>
        </>
      )}
      {!compact ? (
        <p className="flex items-start gap-2 text-sm text-muted">
          <Lock className="mt-0.5 size-4 shrink-0" aria-hidden /> {t("privacy")}
        </p>
      ) : null}
    </form>
  );
}
