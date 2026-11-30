"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, Check, Clock, Lock, RotateCcw, ScrollText, ShieldAlert, Sprout, TriangleAlert, Users } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { useCart } from "@/components/cart/cart-provider";
import { Field, Input } from "@/components/ui/form";
import { BirthForm } from "@/components/calculator/birth-form";
import { NakshatraSelect } from "@/components/calculator/nakshatra-select";
import type { CalcNakshatra, CalcOutcome } from "@/components/calculator/types";
import { ConstellationArc, GrowingTree, Hills, StarField } from "@/components/art/illustrations";
import { NakshatraRing } from "@/components/art/nakshatra-ring";
import { RichText } from "@/components/rich-text";
import { COMPLETE_KIT } from "@/data/products";
import { cn, localDigits } from "@/lib/utils";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

/**
 * The Nakshatra discovery experience: birth details (or a known Nakshatra)
 * → the Nakshatra → its tree → a short, step-by-step story → the full page.
 *
 * Birth details stay in component state only: never stored, logged, sent or
 * put in the URL. The calculation itself lives in BirthForm / lib/calculator.
 */
export function NakshatraFinder({ items, idPrefix = "home" }: { items: CalcNakshatra[]; idPrefix?: string }) {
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

  function reset() {
    setOutcome(null);
    setChosen(null);
    setManual("");
  }

  function plant() {
    if (!selected) return;
    add([{ productId: COMPLETE_KIT.productId, nakshatraSlug: selected.slug, quantity: 1, recipientName: name.trim() || undefined }]);
    router.push("/cart");
  }

  const steps = [t("findStep1"), t("findStep2"), t("findStep3")];

  return (
    <div>
      <ol className="mx-auto mb-8 flex max-w-2xl items-center justify-between gap-2 sm:mb-10" aria-label="Progress">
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
                {done ? <Check className="size-4" aria-hidden /> : localDigits(n, locale)}
              </span>
              <span className={cn("hidden text-sm sm:block", current ? "font-semibold text-forest" : "text-muted")}>{label}</span>
              {i < 2 ? <span className={cn("mx-1 h-px flex-1 transition-colors duration-700", done ? "bg-forest" : "bg-line")} aria-hidden /> : null}
            </li>
          );
        })}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:gap-8">
        {/* Step 1 — input */}
        <div className="h-fit rounded-[1.75rem] border border-line bg-white p-5 shadow-[var(--shadow-soft)] sm:p-7">
          <p className="mb-5 text-[0.97rem] text-charcoal/85">{t("findNeeds")}</p>
          <BirthForm onResult={onResult} idPrefix={idPrefix} compact />
          <Field label={tc("nameLabel")} htmlFor={`${idPrefix}-name`} className="mt-5">
            <Input id={`${idPrefix}-name`} value={name} maxLength={60} autoComplete="off" onChange={(e) => setName(e.target.value)} />
          </Field>
          <p className="mt-4 flex items-start gap-2 text-sm text-muted">
            <Lock className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden /> {t("findPrivacy")}
          </p>
          <div className="gold-rule my-6" />
          <p className="mb-2 text-sm font-semibold text-forest">{t("findKnow")}</p>
          <NakshatraSelect id={`${idPrefix}-manual`} value={manual} onChange={onManual} items={items} />
        </div>

        {/* Steps 2 & 3 — reveal */}
        <div
          ref={panelRef}
          tabIndex={-1}
          className="bg-night relative flex min-h-[30rem] scroll-mt-28 flex-col overflow-hidden rounded-[1.75rem] text-cream shadow-2xl outline-none"
        >
          <StarField count={45} seed={selected?.number ?? 3} />
          <p className="sr-only" aria-live="polite">
            {selected ? `${t("revealEyebrow")}: ${L(selected.name)}. ${t("revealTreeLabel")}: ${L(selected.tree)}.` : outcome?.kind === "ambiguous" ? tc("ambiguousTitle") : ""}
          </p>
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
                    <li key={o.number} className="anim-rise" style={d(i * 120)}>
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
            <Result
              key={selected.number}
              n={selected}
              name={name.trim()}
              pada={outcome.kind === "exact" ? outcome.pada : null}
              nearBoundary={outcome.kind === "exact" && outcome.nearBoundary}
              onPlant={plant}
              onReset={reset}
            />
          ) : null}
          {!selected ? <Hills className="relative mt-auto h-14" /> : null}
        </div>
      </div>
    </div>
  );
}

function Result({
  n,
  name,
  pada,
  nearBoundary,
  onPlant,
  onReset,
}: {
  n: CalcNakshatra;
  name: string;
  pada: number | null;
  nearBoundary: boolean;
  onPlant: () => void;
  onReset: () => void;
}) {
  const t = useTranslations("story");
  const tc = useTranslations("calculator");
  const tn = useTranslations("nakshatra");
  const locale = useLocale();
  const L = (v: { en: string; mr: string }) => (locale === "mr" ? v.mr : v.en);
  const other = locale === "mr" ? "en" : "mr";

  return (
    <div className="relative flex flex-1 flex-col">
      {/* Your Nakshatra → Your Associated Tree */}
      <div className="grid items-center gap-4 p-6 pb-2 sm:grid-cols-[1fr_auto] sm:p-8 sm:pb-2">
        <div className="min-w-0">
          <p className="anim-rise text-sm font-semibold uppercase tracking-[0.16em] text-gold">
            {t("revealEyebrow")}
            {name ? ` · ${name}` : ""}
          </p>
          <h3 className="anim-rise mt-1 text-4xl text-cream [overflow-wrap:anywhere] sm:text-5xl lg:text-4xl xl:text-5xl" style={d(120)}>
            {L(n.name)}
          </h3>
          <p className="anim-rise text-cream/60" style={d(200)}>
            <span lang={other}>{n.name[other]}</span>
            {" · "}
            {t("revealPosition", { number: localDigits(n.number, locale) })}
            {pada ? ` · ${tc("padaNote", { pada: localDigits(pada, locale) })}` : ""}
          </p>
          <div className="gold-rule anim-rise my-4 w-24" style={d(300)} />
          <p className="anim-rise text-xs font-semibold uppercase tracking-[0.16em] text-gold" style={d(600)}>
            {t("revealTreeLabel")}
          </p>
          <p className="anim-rise mt-1 font-serif text-3xl leading-tight text-cream" style={d(700)}>
            <span lang="mr">{n.tree.mr}</span>
            <span className="block text-xl text-cream/80" lang="en">{n.tree.en}</span>
          </p>
          <p className="anim-rise mt-1 italic text-cream/60" style={d(800)}>{n.tree.botanicalName}</p>
        </div>
        <div className="relative mx-auto hidden w-40 sm:block lg:hidden xl:block" aria-hidden>
          <NakshatraRing number={n.number} className="absolute inset-0 w-40 opacity-80" />
          <GrowingTree className="relative mx-auto mt-6 w-28" />
        </div>
      </div>

      {nearBoundary ? (
        <p className="mx-6 mt-3 flex gap-2 rounded-xl bg-white/5 p-3 text-sm text-gold sm:mx-8">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {tc("nearBoundary")}
        </p>
      ) : null}

      {/* Discover Its Story */}
      <StoryStepper n={n} />

      {/* Next actions */}
      <div className="relative mt-auto border-t border-white/10 bg-forest-900/50 p-6 backdrop-blur sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href={`/nakshatra/${n.slug}`}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 font-semibold text-forest-900 transition-transform hover:-translate-y-0.5"
          >
            {t("revealRead")} <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link href="/nakshatra" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cream/30 px-6 font-semibold text-cream hover:bg-white/10">
            {t("revealAll")}
          </Link>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <button type="button" onClick={onPlant} className="inline-flex items-center gap-1.5 text-cream/80 underline-offset-4 hover:text-cream hover:underline">
            <Sprout className="size-4 text-gold" aria-hidden /> {t("revealOrder")}
          </button>
          <Link href="/family-order" className="inline-flex items-center gap-1.5 text-cream/80 underline-offset-4 hover:text-cream hover:underline">
            <Users className="size-4" aria-hidden /> {t("revealFamily")}
          </Link>
          <button type="button" onClick={onReset} className="inline-flex items-center gap-1.5 text-cream/80 underline-offset-4 hover:text-cream hover:underline">
            <RotateCcw className="size-4" aria-hidden /> {t("revealAgain")}
          </button>
        </div>
        <p className="mt-3 text-xs text-cream/50">{tn("legendTraditional")}</p>
      </div>
    </div>
  );
}

/**
 * Four short chapters, one at a time: the Nakshatra, its tree, what tradition
 * records, and the tree's life in nature. All text comes from the knowledge
 * base summaries — nothing is generated here.
 */
function StoryStepper({ n }: { n: CalcNakshatra }) {
  const t = useTranslations("story");
  const tn = useTranslations("nakshatra");
  const locale = useLocale();
  const L = (v: { en: string; mr: string }) => (locale === "mr" ? v.mr : v.en);
  const [i, setI] = React.useState(0);
  const id = React.useId();

  const chapters: { title: string; body: React.ReactNode }[] = [
    {
      title: t("chapterNakshatra"),
      body: (
        <>
          <p><RichText text={L(n.summary.intro)} /></p>
          <dl className="mt-3 flex flex-wrap gap-2 text-sm">
            <div className="rounded-full border border-white/15 px-3 py-1"><dt className="inline text-cream/55">{tn("rashi")}: </dt><dd className="inline">{L(n.rashi)}</dd></div>
            <div className="rounded-full border border-white/15 px-3 py-1"><dt className="inline text-cream/55">{tn("deity")}: </dt><dd className="inline">{L(n.deity)}</dd></div>
          </dl>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-gold"><ScrollText className="size-3.5" aria-hidden /> {t("traditionNote")}</p>
        </>
      ),
    },
    {
      title: t("chapterTree"),
      body: (
        <>
          <p><RichText text={L(n.summary.tree)} /></p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            {n.tree.sanskrit ? (
              <>
                <dt className="text-cream/55">{tn("sanskrit")}</dt>
                <dd lang="sa">{n.tree.sanskrit}</dd>
              </>
            ) : null}
            <dt className="text-cream/55">{tn("botanicalName")}</dt>
            <dd className="italic">{n.tree.botanicalName}</dd>
            <dt className="text-cream/55">{tn("family")}</dt>
            <dd>{n.tree.family}</dd>
          </dl>
        </>
      ),
    },
    {
      title: t("chapterTradition"),
      body: (
        <>
          <p><RichText text={L(n.summary.tradition)} /></p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-gold"><ScrollText className="size-3.5" aria-hidden /> {t("traditionNote")}</p>
          {n.conflicting ? (
            <div className="mt-3 rounded-xl border border-gold/30 bg-gold/10 p-3 text-sm">
              <p className="flex items-center gap-1.5 font-semibold text-gold"><TriangleAlert className="size-4" aria-hidden /> {t("conflictShort")}</p>
              <p className="mt-1 text-cream/80">{tn("conflictText")}</p>
              {n.sourceComparison ? <p className="mt-1 text-cream/70">{L(n.sourceComparison)}</p> : null}
            </div>
          ) : null}
        </>
      ),
    },
    {
      title: t("chapterNature"),
      body: (
        <>
          <p><RichText text={L(n.summary.ecology)} /></p>
          {n.safety ? (
            <p className="mt-3 flex gap-2 rounded-xl bg-danger-50/10 p-3 text-sm text-cream/85">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
              <span><strong className="text-gold">{tn("safety")}:</strong> {L(n.safety)}</span>
            </p>
          ) : null}
        </>
      ),
    },
  ];

  const last = chapters.length - 1;

  return (
    <section aria-labelledby={`${id}-h`} className="anim-rise px-6 pt-5 sm:px-8" style={d(950)}>
      <h4 id={`${id}-h`} className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-gold">{t("revealStoryLabel")}</h4>
      <ol className="mt-3 grid grid-cols-4 gap-1.5">
        {chapters.map((c, k) => (
          <li key={c.title}>
            <button
              type="button"
              onClick={() => setI(k)}
              aria-current={k === i ? "step" : undefined}
              aria-controls={`${id}-panel`}
              className="group block w-full pt-1 text-left"
            >
              <span className={cn("block h-1 rounded-full transition-colors duration-500", k <= i ? "bg-gold" : "bg-white/15 group-hover:bg-white/30")} />
              <span className={cn("mt-1.5 hidden text-xs leading-tight sm:block", k === i ? "text-cream" : "text-cream/55")}>{c.title}</span>
              <span className="sr-only sm:hidden">{c.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <div id={`${id}-panel`} className="mt-4 min-h-[9.5rem] rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5">
        <div key={i} className="anim-rise">
          <p className="font-serif text-xl text-cream">{chapters[i].title}</p>
          <div className="mt-2 text-[0.97rem] text-cream/85">{chapters[i].body}</div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between pb-5 text-sm">
        <button
          type="button"
          onClick={() => setI((v) => Math.max(0, v - 1))}
          disabled={i === 0}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-cream/80 hover:bg-white/10 disabled:invisible"
        >
          <ArrowLeft className="size-4" aria-hidden /> {t("storyPrev")}
        </button>
        <span className="text-cream/55">{t("storyProgress", { current: localDigits(i + 1, locale), total: localDigits(chapters.length, locale) })}</span>
        <button
          type="button"
          onClick={() => setI((v) => Math.min(last, v + 1))}
          disabled={i === last}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-cream/80 hover:bg-white/10 disabled:invisible"
        >
          {t("storyNext")} <ArrowRight className="size-4" aria-hidden />
        </button>
      </div>
    </section>
  );
}
