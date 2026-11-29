"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Check, Clock, Lock, RotateCcw, Sprout, TriangleAlert, Users } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { BirthForm } from "@/components/calculator/birth-form";
import { NakshatraSelect } from "@/components/calculator/nakshatra-select";
import type { CalcNakshatra, CalcOutcome } from "@/components/calculator/types";
import { ConstellationArc, GrowingTree, Hills, StarField } from "@/components/art/illustrations";
import { RichText } from "@/components/rich-text";
import { COMPLETE_KIT } from "@/data/products";
import { cn } from "@/lib/utils";

export function HomeFinder({ items }: { items: CalcNakshatra[] }) {
  const t = useTranslations("story");
  const tc = useTranslations("calculator");
  const locale = useLocale();
  const router = useRouter();
  const { add } = useCart();
  const [name, setName] = React.useState("");
  const [outcome, setOutcome] = React.useState<CalcOutcome | null>(null);
  const [chosen, setChosen] = React.useState<number | null>(null);
  const [manual, setManual] = React.useState("");
  const panelRef = React.useRef<HTMLDivElement>(null);
  const L = (v: { en: string; mr: string }) => (locale === "mr" ? v.mr : v.en);

  const selected = chosen ? items[chosen - 1] : null;
  const step = selected ? 3 : outcome ? 2 : 1;

  function focusPanel() {
    requestAnimationFrame(() => {
      panelRef.current?.focus({ preventScroll: true });
      if (window.innerWidth < 1024) panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function onResult(o: CalcOutcome) {
    setOutcome(o);
    setChosen(o.kind === "ambiguous" ? null : o.number);
    setManual("");
    focusPanel();
  }

  function onManual(slug: string) {
    setManual(slug);
    const n = items.find((i) => i.slug === slug);
    if (!n) return;
    setOutcome({ kind: "whole-day", number: n.number });
    setChosen(n.number);
    focusPanel();
  }

  function plant() {
    if (!selected) return;
    add([{ productId: COMPLETE_KIT.productId, nakshatraSlug: selected.slug, quantity: 1, recipientName: name.trim() || undefined }]);
    router.push("/cart");
  }

  const steps = [t("findStep1"), t("findStep2"), t("findStep3")];

  return (
    <div>
      <ol className="mx-auto mb-10 flex max-w-2xl items-center justify-between gap-2" aria-label="Progress">
        {steps.map((label, i) => {
          const n = i + 1;
          const done = n < step;
          const current = n === step;
          return (
            <li key={label} className="flex flex-1 items-center gap-2" aria-current={current ? "step" : undefined}>
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full border text-sm font-bold transition-all duration-500",
                  done ? "border-forest bg-forest text-cream" : current ? "scale-110 border-gold bg-gold text-forest-900 shadow-lg" : "border-line bg-white text-muted",
                )}
              >
                {done ? <Check className="size-4" aria-hidden /> : n}
              </span>
              <span className={cn("hidden text-sm sm:block", current ? "font-semibold text-forest" : "text-muted")}>{label}</span>
              {i < 2 ? <span className={cn("mx-1 h-px flex-1 transition-colors duration-700", done ? "bg-forest" : "bg-line")} aria-hidden /> : null}
            </li>
          );
        })}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-8">
        {/* Step 1 — input */}
        <div className="rounded-[1.75rem] border border-line bg-white p-5 shadow-[var(--shadow-soft)] sm:p-7">
          <Field label={tc("nameLabel")} htmlFor="home-name" className="mb-5">
            <Input id="home-name" value={name} maxLength={60} autoComplete="off" onChange={(e) => setName(e.target.value)} />
          </Field>
          <BirthForm onResult={onResult} idPrefix="home" compact />
          <p className="mt-4 flex items-start gap-2 text-sm text-muted">
            <Lock className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden /> {t("findPrivacy")}
          </p>
          <div className="gold-rule my-6" />
          <p className="mb-2 text-sm font-semibold text-forest">{t("findKnow")}</p>
          <NakshatraSelect id="home-manual" value={manual} onChange={onManual} items={items} />
        </div>

        {/* Steps 2 & 3 — reveal */}
        <div
          ref={panelRef}
          tabIndex={-1}
          aria-live="polite"
          className="bg-night relative flex min-h-[30rem] scroll-mt-28 flex-col overflow-hidden rounded-[1.75rem] text-cream shadow-2xl outline-none"
        >
          <StarField count={45} seed={selected?.number ?? 3} />
          {!outcome ? (
            <div className="relative flex flex-1 flex-col items-center justify-center p-8 text-center">
              <ConstellationArc className="w-48 opacity-60" glow={false} />
              <GrowingTree stage="seed" className="mt-2 w-36 opacity-90" />
              <h3 className="mt-4 text-2xl text-cream">{t("findWaitingTitle")}</h3>
              <p className="mt-2 max-w-sm text-cream/70">{t("findWaitingText")}</p>
            </div>
          ) : outcome.kind === "ambiguous" && !chosen ? (
            <div className="relative flex flex-1 flex-col justify-center p-6 sm:p-8">
              <Clock className="size-7 text-gold" aria-hidden />
              <h3 className="mt-3 text-2xl text-cream">{tc("ambiguousTitle")}</h3>
              <p className="mt-2 text-cream/75">{tc("ambiguousText")}</p>
              <ul className="mt-5 grid gap-3">
                {outcome.options.map((o, i) => {
                  const n = items[o.number - 1];
                  return (
                    <li key={o.number} className="anim-rise" style={{ "--d": `${i * 120}ms` } as React.CSSProperties}>
                      <button
                        type="button"
                        onClick={() => {
                          setChosen(o.number);
                          focusPanel();
                        }}
                        className="w-full rounded-2xl border border-white/15 bg-white/5 p-4 text-left transition-colors hover:border-gold/60 hover:bg-white/10"
                      >
                        <span className="block font-serif text-xl text-cream">{L(n.name)} — {L(n.tree)}</span>
                        <span className="text-sm text-cream/65">{tc("ambiguousRange", { from: o.fromIst, to: o.toIst })}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : selected ? (
            <div key={selected.number} className="relative flex flex-1 flex-col">
              <div className="grid flex-1 items-center gap-2 p-6 sm:grid-cols-[1.1fr_1fr] sm:p-8">
                <div>
                  <p className="anim-rise text-sm font-semibold uppercase tracking-[0.16em] text-gold">
                    {t("revealEyebrow")}
                    {name.trim() ? ` · ${name.trim()}` : ""}
                  </p>
                  <h3 className="anim-rise mt-2 text-4xl text-cream [overflow-wrap:anywhere] sm:text-5xl" style={{ "--d": "120ms" } as React.CSSProperties}>
                    {L(selected.name)}
                  </h3>
                  <p className="anim-rise text-cream/60" style={{ "--d": "200ms" } as React.CSSProperties} lang={locale === "mr" ? "en" : "mr"}>
                    {locale === "mr" ? selected.name.en : selected.name.mr}
                    {outcome.kind === "exact" ? ` · ${tc("padaNote", { pada: outcome.pada })}` : ""}
                  </p>
                  <div className="gold-rule anim-rise my-5 w-24" style={{ "--d": "300ms" } as React.CSSProperties} />
                  <p className="anim-rise text-xs font-semibold uppercase tracking-[0.16em] text-gold" style={{ "--d": "700ms" } as React.CSSProperties}>
                    {t("revealTreeLabel")}
                  </p>
                  <p className="anim-rise mt-1 font-serif text-3xl leading-tight text-cream" style={{ "--d": "800ms" } as React.CSSProperties}>
                    <span lang="mr">{selected.tree.mr}</span>
                    <span className="block text-xl text-cream/80" lang="en">{selected.tree.en}</span>
                  </p>
                  <p className="anim-rise mt-1 italic text-cream/60" style={{ "--d": "900ms" } as React.CSSProperties}>{selected.tree.botanicalName}</p>
                </div>
                <GrowingTree className="mx-auto w-44 sm:w-full sm:max-w-[16rem]" />
              </div>
              <div className="relative border-t border-white/10 bg-forest-900/50 p-6 backdrop-blur sm:px-8">
                {outcome.kind === "exact" && outcome.nearBoundary ? (
                  <p className="mb-3 flex gap-2 text-sm text-gold"><TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {tc("nearBoundary")}</p>
                ) : null}
                <p className="anim-rise mb-4 text-cream/80" style={{ "--d": "1100ms" } as React.CSSProperties}>
                  <RichText text={L(selected.summary.ecology)} />
                </p>
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Button variant="gold" size="lg" onClick={plant}>
                    <Sprout aria-hidden /> {t("revealOrder")}
                  </Button>
                  <Link href={`/nakshatra/${selected.slug}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cream/30 px-6 font-semibold text-cream hover:bg-white/10">
                    {t("revealRead", { tree: L(selected.tree).split(/[,/]/)[0].trim() })} <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  <Link href="/family-order" className="inline-flex items-center gap-1.5 text-cream/80 underline-offset-4 hover:underline"><Users className="size-4" aria-hidden /> {t("revealFamily")}</Link>
                  <button type="button" onClick={() => { setOutcome(null); setChosen(null); setManual(""); }} className="inline-flex items-center gap-1.5 text-cream/80 underline-offset-4 hover:underline">
                    <RotateCcw className="size-4" aria-hidden /> {t("revealAgain")}
                  </button>
                </div>
              </div>
            </div>
          ) : null}
          {!selected ? <Hills className="relative mt-auto h-14" /> : null}
        </div>
      </div>
    </div>
  );
}
