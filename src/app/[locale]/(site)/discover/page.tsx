import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { PageHero } from "@/components/layout/page-hero";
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
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} compact />
      <div className="container-page py-12 sm:py-16">
        <DiscoverClient items={getCalcNakshatras()} />
      </div>
    </>
  );
}
