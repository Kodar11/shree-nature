import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { SectionHeading } from "@/components/ui/primitives";
import { DiscoverClient } from "@/components/calculator/discover-client";
import { getCalcNakshatras } from "@/components/calculator/calc-data";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("calculator");
  return pageMetadata({ locale, path: "/discover", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function DiscoverPage() {
  const t = await getTranslations("calculator");
  return (
    <div className="container-page py-12 sm:py-16">
      <SectionHeading as="h1" eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <DiscoverClient items={getCalcNakshatras()} />
    </div>
  );
}
