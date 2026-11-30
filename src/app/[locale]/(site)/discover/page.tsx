import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { Info, Lock } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { NakshatraFinder } from "@/components/calculator/nakshatra-finder";
import { getCalcNakshatras } from "@/components/calculator/calc-data";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("calculator");
  return pageMetadata({ locale, path: "/discover", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function DiscoverPage() {
  const t = await getTranslations("calculator");
  const ts = await getTranslations("story");
  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={ts("findTitle")} intro={ts("findText")} compact />
      <div className="container-page py-12 sm:py-16">
        <NakshatraFinder items={getCalcNakshatras()} idPrefix="calc" />
        <section aria-labelledby="method-h" className="mx-auto mt-14 grid max-w-4xl gap-6 rounded-[var(--radius-card)] border border-line bg-white p-6 sm:grid-cols-2 sm:p-8">
          <div>
            <h2 id="method-h" className="flex items-center gap-2 text-2xl"><Info className="size-5 text-gold-700" aria-hidden /> {t("methodTitle")}</h2>
            <p className="mt-3 text-[0.97rem] text-muted">{t("methodText")}</p>
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-2xl"><Lock className="size-5 text-gold-700" aria-hidden /> {t("placeLabel")}</h2>
            <p className="mt-3 text-[0.97rem] text-muted">{t("placeHint")} {t("outsideIndia")}</p>
            <p className="mt-3 text-[0.97rem] text-muted">{t("privacy")}</p>
          </div>
        </section>
      </div>
    </>
  );
}
