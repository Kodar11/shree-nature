import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { SectionHeading } from "@/components/ui/primitives";
import { FamilyBuilder } from "@/components/family/family-builder";
import { getCalcNakshatras } from "@/components/calculator/calc-data";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("family");
  return pageMetadata({ locale, path: "/family-order", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function FamilyOrderPage() {
  const t = await getTranslations("family");
  return (
    <div className="container-page max-w-4xl py-12 sm:py-16">
      <SectionHeading as="h1" eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <FamilyBuilder items={getCalcNakshatras()} />
    </div>
  );
}
