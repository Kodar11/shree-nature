"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Pencil, Trash2, Users, Info } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useCart, type CartItem } from "./cart-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, Badge } from "@/components/ui/primitives";
import { Input } from "@/components/ui/form";
import { NakshatraSelect } from "@/components/calculator/nakshatra-select";
import { QuantityStepper } from "@/components/products/add-to-cart-form";
import type { CalcNakshatra } from "@/components/calculator/types";
import { DELIVERY_CHARGE_PAISE, getProduct } from "@/data/products";
import { formatInr } from "@/lib/pricing";

export function useCartTotals(items: CartItem[]) {
  return React.useMemo(() => {
    const subtotal = items.reduce((s, i) => s + (getProduct(i.productId)?.placeholderPricePaise ?? 0) * i.quantity, 0);
    const delivery = DELIVERY_CHARGE_PAISE ?? 0;
    return { subtotal, delivery, total: subtotal + delivery, kits: items.reduce((s, i) => s + i.quantity, 0) };
  }, [items]);
}

function CartLine({ item, nakshatras }: { item: CartItem; nakshatras: CalcNakshatra[] }) {
  const t = useTranslations("cart");
  const tc = useTranslations("common");
  const locale = useLocale();
  const { update, remove } = useCart();
  const [editing, setEditing] = React.useState(false);
  const [name, setName] = React.useState(item.recipientName ?? "");
  const [slug, setSlug] = React.useState(item.nakshatraSlug);
  const product = getProduct(item.productId);
  const n = nakshatras.find((x) => x.slug === item.nakshatraSlug);
  const L = (v: { en: string; mr: string }) => (locale === "mr" ? v.mr : v.en);
  const fmt = (p: number) => formatInr(p, locale === "mr" ? "mr" : "en");

  if (!product || !n) {
    return (
      <li className="flex items-center justify-between gap-3 p-5">
        <p className="text-danger">{t("unknownItem")}</p>
        <Button variant="ghost" size="sm" onClick={() => remove(item.id)}><Trash2 aria-hidden /> {tc("remove")}</Button>
      </li>
    );
  }

  return (
    <li className="p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-muted">{L(product.name)}</p>
          <p className="font-serif text-xl text-forest">{L(n.tree)}</p>
          <p className="text-[0.95rem]">{L(n.name)} · <span className="italic text-muted">{n.tree.botanicalName}</span></p>
          <p className="mt-1 text-sm">{item.recipientName ? <Badge tone="sage">{t("for", { name: item.recipientName })}</Badge> : <span className="text-muted">{t("noName")}</span>}</p>
        </div>
        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
          <QuantityStepper value={item.quantity} onChange={(q) => update(item.id, { quantity: q })} label={t("quantity")} />
          <p className="font-semibold">{fmt(product.placeholderPricePaise * item.quantity)}</p>
        </div>
      </div>

      {editing ? (
        <div className="mt-4 grid gap-3 rounded-2xl bg-cream-50 p-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${item.id}-name`} className="mb-1 block text-sm font-semibold text-forest">{t("editName")}</label>
            <Input id={`${item.id}-name`} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label htmlFor={`${item.id}-tree`} className="mb-1 block text-sm font-semibold text-forest">{t("changeTree")}</label>
            <NakshatraSelect id={`${item.id}-tree`} value={slug} onChange={setSlug} items={nakshatras} />
          </div>
          <div className="flex gap-2 sm:col-span-2">
            <Button size="sm" onClick={() => { update(item.id, { recipientName: name.trim() || undefined, nakshatraSlug: slug || item.nakshatraSlug }); setEditing(false); }}>{tc("save")}</Button>
            <Button size="sm" variant="ghost" onClick={() => { setName(item.recipientName ?? ""); setSlug(item.nakshatraSlug); setEditing(false); }}>{tc("cancel")}</Button>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => setEditing(true)}><Pencil aria-hidden /> {tc("edit")}</Button>
          <Button variant="ghost" size="sm" onClick={() => remove(item.id)}><Trash2 aria-hidden /> {tc("remove")}</Button>
        </div>
      )}
    </li>
  );
}

export function OrderSummaryTotals({ subtotal, delivery, total, kits }: { subtotal: number; delivery: number; total: number; kits: number }) {
  const t = useTranslations("cart");
  const tp = useTranslations("product");
  const locale = useLocale();
  const fmt = (p: number) => formatInr(p, locale === "mr" ? "mr" : "en");
  return (
    <dl className="space-y-2 text-[0.97rem]">
      <div className="flex justify-between"><dt>{t("subtotal")} ({t("totalKits", { count: kits })})</dt><dd>{fmt(subtotal)}</dd></div>
      <div className="flex justify-between"><dt>{t("delivery")}</dt><dd>{DELIVERY_CHARGE_PAISE === null ? <span className="text-muted">{t("deliveryPending")}</span> : fmt(delivery)}</dd></div>
      <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>{t("total")}</dt><dd className="font-serif text-2xl text-forest">{fmt(total)}</dd></div>
      <p className="flex gap-2 pt-1 text-sm text-muted"><Info className="mt-0.5 size-4 shrink-0" aria-hidden /> {tp("priceNote")}</p>
    </dl>
  );
}

export function CartView({ nakshatras }: { nakshatras: CalcNakshatra[] }) {
  const t = useTranslations("cart");
  const tc = useTranslations("common");
  const { items, hydrated } = useCart();
  const totals = useCartTotals(items);

  if (!hydrated) return <p className="text-muted">{tc("loading")}</p>;
  if (items.length === 0) {
    return (
      <Card className="p-10 text-center">
        <p className="text-lg">{t("empty")}</p>
        <Link href="/discover" className={`${buttonVariants({ size: "lg" })} mt-5`}>{t("emptyCta")}</Link>
      </Card>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div>
        <Card>
          <ul className="divide-y divide-line">
            {items.map((item) => <CartLine key={item.id} item={item} nakshatras={nakshatras} />)}
          </ul>
        </Card>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/family-order" className={buttonVariants({ variant: "secondary" })}><Users aria-hidden /> {t("addFamily")}</Link>
          <Link href="/nakshatra" className={buttonVariants({ variant: "ghost" })}>{t("continue")}</Link>
        </div>
        <p className="mt-4 text-sm text-muted">{t("saved")}</p>
      </div>
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <Card className="p-5">
          <OrderSummaryTotals {...totals} />
          <Link href="/checkout" className={`${buttonVariants({ size: "lg" })} mt-5 w-full`}>
            {t("checkout")} <ArrowRight aria-hidden />
          </Link>
        </Card>
      </aside>
    </div>
  );
}
