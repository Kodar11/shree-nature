"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { NakshatraSelect } from "@/components/calculator/nakshatra-select";
import type { CalcNakshatra } from "@/components/calculator/types";
import { COMPLETE_KIT, ORDER_LIMITS } from "@/data/products";

export function QuantityStepper({ value, onChange, label, max = ORDER_LIMITS.maxQuantityPerLine }: { value: number; onChange: (v: number) => void; label: string; max?: number }) {
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white" role="group" aria-label={label}>
      <button type="button" className="flex size-11 items-center justify-center rounded-full text-forest hover:bg-forest/5 disabled:opacity-40" onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} aria-label="−">
        <Minus className="size-4" aria-hidden />
      </button>
      <output className="w-8 text-center font-semibold" aria-live="polite">{value}</output>
      <button type="button" className="flex size-11 items-center justify-center rounded-full text-forest hover:bg-forest/5 disabled:opacity-40" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="+">
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}

export function AddToCartForm({ items }: { items: CalcNakshatra[] }) {
  const t = useTranslations("product");
  const tf = useTranslations("family");
  const { add } = useCart();
  const router = useRouter();
  const [slug, setSlug] = React.useState("");
  const [recipient, setRecipient] = React.useState("");
  const [qty, setQty] = React.useState(1);
  const [error, setError] = React.useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!slug) {
      setError(true);
      return;
    }
    const { limited } = add([{ productId: COMPLETE_KIT.productId, nakshatraSlug: slug, quantity: qty, recipientName: recipient }]);
    if (limited) toast.error(tf("maxMembers", { max: ORDER_LIMITS.maxTotalKits }));
    else toast.success(t("added"), { action: { label: tf("goToCart"), onClick: () => router.push("/cart") } });
    setRecipient("");
    setQty(1);
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <Field label={t("chooseTree")} htmlFor="kit-tree" hint={t("chooseTreeHint")} error={error && !slug ? t("selectError") : undefined}>
        <NakshatraSelect id="kit-tree" value={slug} onChange={(v) => { setSlug(v); setError(false); }} items={items} ariaInvalid={error && !slug} />
      </Field>
      <p className="-mt-3 text-sm">
        <Link href="/discover" className="font-semibold text-forest underline">{t("notSure")}</Link>
      </p>
      <Field label={t("recipient")} htmlFor="kit-recipient" hint={t("recipientHint")}>
        <Input id="kit-recipient" value={recipient} maxLength={60} onChange={(e) => setRecipient(e.target.value)} autoComplete="off" />
      </Field>
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <p className="mb-1.5 text-sm font-semibold text-forest">{t("quantity")}</p>
          <QuantityStepper value={qty} onChange={setQty} label={t("quantity")} />
        </div>
        <Button type="submit" size="lg" className="mt-6 flex-1 sm:flex-none">
          <ShoppingBag aria-hidden /> {t("addToCart")}
        </Button>
      </div>
    </form>
  );
}
