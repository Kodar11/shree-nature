"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { ArrowRight, Clock, RotateCcw, ShoppingBag, TriangleAlert, Users } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { useCart } from "@/components/cart/cart-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, Badge, Callout } from "@/components/ui/primitives";
import { Field, Input } from "@/components/ui/form";
import { RichText } from "@/components/rich-text";
import { COMPLETE_KIT } from "@/data/products";
import { BirthForm } from "./birth-form";
import { NakshatraSelect } from "./nakshatra-select";
import type { CalcNakshatra, CalcOutcome } from "./types";

export function DiscoverClient({ items }: { items: CalcNakshatra[] }) {
  const t = useTranslations("calculator");
  const tn = useTranslations("nakshatra");
  const tp = useTranslations("product");
  const tf = useTranslations("family");
  const locale = useLocale();
  const router = useRouter();
  const { add } = useCart();
  const [name, setName] = React.useState("");
  const [outcome, setOutcome] = React.useState<CalcOutcome | null>(null);
  const [chosen, setChosen] = React.useState<number | null>(null);
  const [manual, setManual] = React.useState("");
  const resultRef = React.useRef<HTMLDivElement>(null);

  const L = (v: { en: string; mr: string }) => (locale === "mr" ? v.mr : v.en);

  function handleResult(o: CalcOutcome) {
    setOutcome(o);
    setChosen(o.kind === "ambiguous" ? null : o.number);
    requestAnimationFrame(() => resultRef.current?.focus());
  }

  function chooseManual(slug: string) {
    setManual(slug);
    const n = items.find((i) => i.slug === slug);
    if (n) {
      setOutcome({ kind: "whole-day", number: n.number });
      setChosen(n.number);
      requestAnimationFrame(() => resultRef.current?.focus());
    }
  }

  function reset() {
    setOutcome(null);
    setChosen(null);
    setManual("");
  }

  const selected = chosen ? items[chosen - 1] : null;

  function addToCart() {
    if (!selected) return;
    add([{ productId: COMPLETE_KIT.productId, nakshatraSlug: selected.slug, quantity: 1, recipientName: name.trim() || undefined }]);
    toast.success(tp("added"), { action: { label: tf("goToCart"), onClick: () => router.push("/cart") } });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
      <Card className="p-5 sm:p-7">
        <Field label={t("nameLabel")} htmlFor="calc-name" className="mb-5">
          <Input id="calc-name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} autoComplete="off" />
        </Field>
        <BirthForm onResult={handleResult} idPrefix="calc" />
        <div className="mt-6 border-t border-line pt-5">
          <p className="mb-2 text-sm font-semibold text-forest">{t("knowIt")}</p>
          <NakshatraSelect id="calc-manual" value={manual} onChange={chooseManual} items={items} />
        </div>
      </Card>

      <div ref={resultRef} tabIndex={-1} aria-live="polite" className="outline-none">
        {!outcome ? (
          <div className="flex h-full min-h-72 flex-col justify-center rounded-[var(--radius-card)] border border-dashed border-line bg-white/50 p-8">
            <h2 className="text-2xl">{t("methodTitle")}</h2>
            <p className="mt-3 text-muted">{t("methodText")}</p>
          </div>
        ) : outcome.kind === "ambiguous" && !chosen ? (
          <Card className="p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <Clock className="mt-1 size-6 shrink-0 text-gold-700" aria-hidden />
              <div>
                <h2 className="text-2xl">{t("ambiguousTitle")}</h2>
                <p className="mt-2 text-muted">{t("ambiguousText")}</p>
              </div>
            </div>
            <ul className="mt-6 grid gap-3">
              {outcome.options.map((o) => {
                const n = items[o.number - 1];
                return (
                  <li key={o.number} className="flex flex-col gap-3 rounded-2xl border border-line p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-serif text-xl text-forest">{L(n.name)} — {L(n.tree)}</p>
                      <p className="text-sm text-muted">{t("ambiguousRange", { from: o.fromIst, to: o.toIst })}</p>
                    </div>
                    <Button variant="secondary" onClick={() => setChosen(o.number)}>{t("chooseThis")}</Button>
                  </li>
                );
              })}
            </ul>
          </Card>
        ) : selected ? (
          <Card className="overflow-hidden">
            <div className="relative bg-forest p-6 text-cream sm:p-8">
              <div className="star-field absolute inset-0 opacity-60" aria-hidden />
              <div className="relative">
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-gold">
                  {t("resultEyebrow")} {name.trim() ? t("resultFor", { name: name.trim() }) : ""}
                </p>
                <h2 className="mt-2 text-4xl text-cream sm:text-5xl">{L(selected.name)}</h2>
                <p className="mt-1 text-cream/75" lang={locale === "mr" ? "en" : "mr"}>{locale === "mr" ? selected.name.en : selected.name.mr}</p>
                {outcome.kind === "exact" ? (
                  <Badge tone="gold" className="mt-3">{t("padaNote", { pada: outcome.pada })}</Badge>
                ) : null}
                <p className="mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-gold">{t("resultTree")}</p>
                <p className="mt-1 font-serif text-3xl text-cream">
                  <span lang="mr">{selected.tree.mr}</span> <span className="text-cream/60">·</span> <span lang="en">{selected.tree.en}</span>
                </p>
                <p className="italic text-cream/80">{selected.tree.botanicalName}</p>
              </div>
            </div>
            <div className="space-y-4 p-6 sm:p-8">
              {outcome.kind === "exact" && outcome.nearBoundary ? (
                <Callout tone="gold" icon={<TriangleAlert />}>{t("nearBoundary")}</Callout>
              ) : null}
              {outcome.kind === "whole-day" && !manual ? <Callout>{t("wholeDay")}</Callout> : null}
              {selected.conflicting ? <Callout tone="gold" icon={<TriangleAlert />}>{tn("conflictText")}</Callout> : null}
              <p><RichText text={L(selected.summary.tree)} /></p>
              <p className="text-muted"><RichText text={L(selected.summary.tradition)} /></p>
              <p className="text-muted"><RichText text={L(selected.summary.ecology)} /></p>
              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
                <Button size="lg" onClick={addToCart}><ShoppingBag aria-hidden /> {t("orderKit")}</Button>
                <Link href={`/nakshatra/${selected.slug}`} className={buttonVariants({ variant: "secondary", size: "lg" })}>
                  {t("exploreTree")} <ArrowRight aria-hidden />
                </Link>
              </div>
              <div className="flex flex-wrap gap-4 pt-1 text-sm">
                <Link href="/family-order" className="inline-flex items-center gap-1.5 font-semibold text-forest underline"><Users className="size-4" aria-hidden /> {t("addFamily")}</Link>
                <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 font-semibold text-forest underline"><RotateCcw className="size-4" aria-hidden /> {t("startOver")}</button>
              </div>
            </div>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
