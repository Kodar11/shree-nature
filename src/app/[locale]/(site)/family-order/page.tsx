import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { PageHero } from "@/components/layout/page-hero";
import { GrowingTree } from "@/components/art/illustrations";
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
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        art={
          <div className="flex items-end justify-center gap-1">
            {[0.7, 1, 0.55, 0.85].map((s, i) => (
              <div key={i} style={{ width: `${s * 28}%` }}>
                <GrowingTree className="w-full" glow={false} stage={i === 2 ? "sapling" : "tree"} />
              </div>
            ))}
          </div>
        }
      />
      <div className="container-page max-w-4xl py-12 sm:py-16">
        <FamilyBuilder items={getCalcNakshatras()} />
      </div>
    </>
  );
}
