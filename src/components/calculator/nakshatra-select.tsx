"use client";

import { useLocale, useTranslations } from "next-intl";
import { Select } from "@/components/ui/form";
import type { CalcNakshatra } from "./types";

export function NakshatraSelect({
  id,
  value,
  onChange,
  items,
  ariaInvalid,
}: {
  id: string;
  value: string;
  onChange: (slug: string) => void;
  items: CalcNakshatra[];
  ariaInvalid?: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations("product");
  return (
    <Select id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={ariaInvalid || undefined}>
      <option value="">{t("chooseNakshatra")}</option>
      {items.map((n) => (
        <option key={n.slug} value={n.slug}>
          {n.number}. {locale === "mr" ? n.name.mr : n.name.en} — {locale === "mr" ? n.tree.mr : n.tree.en}
        </option>
      ))}
    </Select>
  );
}
