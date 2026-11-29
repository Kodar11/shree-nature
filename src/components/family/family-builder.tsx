"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, Gift, Plus, ShoppingBag, Trash2, User, Users, TriangleAlert } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { Card, Badge, Callout } from "@/components/ui/primitives";
import { Field, Input } from "@/components/ui/form";
import { BirthForm } from "@/components/calculator/birth-form";
import { NakshatraSelect } from "@/components/calculator/nakshatra-select";
import type { CalcNakshatra, CalcOutcome } from "@/components/calculator/types";
import { COMPLETE_KIT, ORDER_LIMITS } from "@/data/products";
import { formatInr } from "@/lib/pricing";
import { cn } from "@/lib/utils";

type Audience = "me" | "family" | "gift";

interface Member {
  id: string;
  name: string;
  method: "birth" | "known";
  /** Calculation outcome only — birth details are never kept. */
  outcome: CalcOutcome | null;
  slug: string;
  confirmed: boolean;
}

let counter = 0;
const newMember = (): Member => ({ id: `m${Date.now()}-${counter++}`, name: "", method: "birth", outcome: null, slug: "", confirmed: false });

const MAX_MEMBERS = ORDER_LIMITS.maxLines;

export function FamilyBuilder({ items }: { items: CalcNakshatra[] }) {
  const t = useTranslations("family");
  const tc = useTranslations("calculator");
  const tCart = useTranslations("cart");
  const tCommon = useTranslations("common");
  const tProduct = useTranslations("product");
  const locale = useLocale();
  const router = useRouter();
  const { add } = useCart();
  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [audience, setAudience] = React.useState<Audience | null>(null);
  const [members, setMembers] = React.useState<Member[]>([]);
  const [showErrors, setShowErrors] = React.useState(false);
  const headingRef = React.useRef<HTMLHeadingElement>(null);

  const L = (v: { en: string; mr: string }) => (locale === "mr" ? v.mr : v.en);
  const bySlug = (slug: string) => items.find((i) => i.slug === slug);

  function goto(s: 1 | 2 | 3) {
    setStep(s);
    requestAnimationFrame(() => {
      headingRef.current?.focus();
      headingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function chooseAudience(a: Audience) {
    setAudience(a);
    if (members.length === 0) setMembers(a === "family" ? [newMember(), newMember()] : [newMember()]);
    goto(2);
  }

  const update = (id: string, patch: Partial<Member>) => setMembers((ms) => ms.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const remove = (id: string) => setMembers((ms) => ms.filter((m) => m.id !== id));

  const allConfirmed = members.length > 0 && members.every((m) => m.confirmed && m.slug);
  const total = members.length * COMPLETE_KIT.placeholderPricePaise;

  function addAll() {
    const { limited } = add(members.map((m) => ({ productId: COMPLETE_KIT.productId, nakshatraSlug: m.slug, quantity: 1, recipientName: m.name.trim() || undefined })));
    if (limited) toast.error(t("maxMembers", { max: ORDER_LIMITS.maxTotalKits }));
    else toast.success(t("addedToCart"));
    router.push("/cart");
  }

  const steps = [t("step1"), t("step2"), t("step3")];

  return (
    <div>
      {/* Progress */}
      <ol className="mb-8 grid grid-cols-3 gap-2" aria-label="Progress">
        {steps.map((label, i) => {
          const n = (i + 1) as 1 | 2 | 3;
          const state = n < step ? "done" : n === step ? "current" : "todo";
          return (
            <li key={label} aria-current={state === "current" ? "step" : undefined} className="flex flex-col items-center gap-1.5 text-center sm:flex-row sm:text-left">
              <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold", state === "done" ? "bg-forest text-cream" : state === "current" ? "bg-gold text-forest-900" : "bg-cream-200 text-muted")}>
                {state === "done" ? <Check className="size-4" aria-hidden /> : n}
              </span>
              <span className={cn("text-sm", state === "current" ? "font-semibold text-forest" : "text-muted")}>{label}</span>
            </li>
          );
        })}
      </ol>

      <h2 ref={headingRef} tabIndex={-1} className="mb-5 scroll-mt-28 text-2xl outline-none sm:text-3xl">
        {steps[step - 1]}
      </h2>

      {step === 1 ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {([
            { key: "me", icon: User, label: t("forMe") },
            { key: "family", icon: Users, label: t("forFamily") },
            { key: "gift", icon: Gift, label: t("forGift") },
          ] as const).map((o) => (
            <button
              key={o.key}
              type="button"
              onClick={() => chooseAudience(o.key)}
              aria-pressed={audience === o.key}
              className={cn(
                "flex min-h-32 flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border-2 bg-white p-6 text-lg font-semibold text-forest shadow-[var(--shadow-soft)] transition-colors hover:border-forest/60",
                audience === o.key ? "border-forest" : "border-transparent",
              )}
            >
              <o.icon className="size-8 text-gold-700" aria-hidden />
              {o.label}
            </button>
          ))}
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-5">
          {members.map((m, index) => {
            const tree = m.slug ? bySlug(m.slug) : undefined;
            const missing = showErrors && !(m.confirmed && m.slug);
            return (
              <Card key={m.id} className={cn("p-5 sm:p-6", missing && "border-danger/50")}>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h3 className="text-xl">{m.name.trim() || t("member", { number: index + 1 })}</h3>
                  {members.length > 1 ? (
                    <Button variant="ghost" size="sm" onClick={() => remove(m.id)} aria-label={`${t("removeMember")}: ${m.name || t("member", { number: index + 1 })}`}>
                      <Trash2 aria-hidden /> <span className="hidden sm:inline">{t("removeMember")}</span>
                    </Button>
                  ) : null}
                </div>

                <Field label={t("memberName")} htmlFor={`${m.id}-name`} className="mb-4">
                  <Input id={`${m.id}-name`} value={m.name} maxLength={60} placeholder={t("memberNamePlaceholder")} onChange={(e) => update(m.id, { name: e.target.value })} autoComplete="off" />
                </Field>

                {m.confirmed && tree ? (
                  <div className="flex flex-col gap-3 rounded-2xl bg-sage-100/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <Badge tone="forest"><Check className="size-3" aria-hidden /> {t("confirmed")}</Badge>
                      <p className="mt-2 font-serif text-xl text-forest">{L(tree.name)} — {L(tree.tree)}</p>
                      <p className="text-sm italic text-muted">{tree.tree.botanicalName}</p>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => update(m.id, { confirmed: false, outcome: null, slug: "" })}>{t("changeTree")}</Button>
                  </div>
                ) : (
                  <>
                    <fieldset className="mb-4">
                      <legend className="mb-1.5 text-sm font-semibold text-forest">{t("howToFind")}</legend>
                      <div className="flex flex-wrap gap-2">
                        {(["birth", "known"] as const).map((method) => (
                          <label key={method} className={cn("flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[0.95rem]", m.method === method ? "border-forest bg-forest/5 font-semibold text-forest" : "border-line bg-white")}>
                            <input type="radio" className="sr-only" name={`${m.id}-method`} checked={m.method === method} onChange={() => update(m.id, { method, outcome: null, slug: "" })} />
                            {method === "birth" ? t("byBirth") : t("byKnown")}
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    {m.method === "known" ? (
                      <NakshatraSelect id={`${m.id}-known`} value={m.slug} onChange={(slug) => update(m.id, { slug })} items={items} />
                    ) : m.outcome ? null : (
                      <BirthForm compact clearOnResult idPrefix={m.id} onResult={(o) => update(m.id, { outcome: o, slug: o.kind === "ambiguous" ? "" : items[o.number - 1].slug })} />
                    )}

                    {m.method === "birth" && m.outcome?.kind === "ambiguous" ? (
                      <div className="space-y-2">
                        <p className="text-sm text-muted">{tc("ambiguousText")}</p>
                        {m.outcome.options.map((o) => {
                          const n = items[o.number - 1];
                          return (
                            <label key={o.number} className={cn("flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border p-3", m.slug === n.slug ? "border-forest bg-forest/5" : "border-line bg-white")}>
                              <input type="radio" name={`${m.id}-amb`} checked={m.slug === n.slug} onChange={() => update(m.id, { slug: n.slug })} className="size-4 accent-[var(--color-forest)]" />
                              <span>
                                <span className="font-semibold text-forest">{L(n.name)} — {L(n.tree)}</span>
                                <span className="block text-sm text-muted">{tc("ambiguousRange", { from: o.fromIst, to: o.toIst })}</span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    ) : null}

                    {m.method === "birth" && m.outcome && m.outcome.kind !== "ambiguous" && tree ? (
                      <div className="rounded-2xl border border-line p-4">
                        <p className="font-serif text-xl text-forest">{L(tree.name)} — {L(tree.tree)}</p>
                        {m.outcome.kind === "exact" && m.outcome.nearBoundary ? (
                          <p className="mt-2 flex gap-2 text-sm text-gold-700"><TriangleAlert className="size-4 shrink-0" aria-hidden /> {tc("nearBoundary")}</p>
                        ) : null}
                      </div>
                    ) : null}

                    {m.slug ? (
                      <div className="mt-4 flex flex-wrap gap-3">
                        <Button onClick={() => update(m.id, { confirmed: true })}><Check aria-hidden /> {t("confirmTree")}</Button>
                        {m.method === "birth" && m.outcome ? (
                          <Button variant="ghost" onClick={() => update(m.id, { outcome: null, slug: "" })}>{tc("startOver")}</Button>
                        ) : null}
                      </div>
                    ) : null}
                  </>
                )}
              </Card>
            );
          })}

          {members.length < MAX_MEMBERS ? (
            <Button variant="secondary" size="lg" className="w-full border-dashed" onClick={() => setMembers((ms) => [...ms, newMember()])}>
              <Plus aria-hidden /> {t("addMember")}
            </Button>
          ) : (
            <p className="text-sm text-muted">{t("maxMembers", { max: MAX_MEMBERS })}</p>
          )}

          {showErrors && !allConfirmed ? <Callout tone="danger">{t("needTree")}</Callout> : null}

          {/* Sticky action bar on mobile */}
          <div className="sticky bottom-0 -mx-4 flex items-center justify-between gap-3 border-t border-line bg-cream/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0">
            <Button variant="ghost" onClick={() => goto(1)}><ArrowLeft aria-hidden /> {tCommon("back")}</Button>
            <Button size="lg" onClick={() => (allConfirmed ? goto(3) : setShowErrors(true))}>
              {t("continue")} <ArrowRight aria-hidden />
            </Button>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-5">
          <Card className="divide-y divide-line">
            {members.map((m, i) => {
              const tree = bySlug(m.slug)!;
              return (
                <div key={m.id} className="flex items-center justify-between gap-4 p-4 sm:p-5">
                  <div>
                    <p className="font-semibold text-forest">{m.name.trim() || t("member", { number: i + 1 })}</p>
                    <p className="text-[0.97rem]">{L(tree.name)} — {L(tree.tree)}</p>
                    <p className="text-sm italic text-muted">{tree.tree.botanicalName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted">1 ×</p>
                    <p className="font-semibold">{formatInr(COMPLETE_KIT.placeholderPricePaise, locale === "mr" ? "mr" : "en")}</p>
                  </div>
                </div>
              );
            })}
            <div className="flex items-center justify-between bg-cream-50 p-4 sm:p-5">
              <p className="font-semibold">{t("kits", { count: members.length })}</p>
              <p className="font-serif text-2xl text-forest">{formatInr(total, locale === "mr" ? "mr" : "en")}</p>
            </div>
          </Card>
          {COMPLETE_KIT.isDemo ? <p className="text-sm text-muted">{tProduct("priceNote")} {tCart("deliveryPending")}.</p> : null}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <Button variant="ghost" onClick={() => goto(2)}><ArrowLeft aria-hidden /> {tCommon("edit")}</Button>
            <Button size="lg" onClick={addAll}><ShoppingBag aria-hidden /> {t("addToCart")}</Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
