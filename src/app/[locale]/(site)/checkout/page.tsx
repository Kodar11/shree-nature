import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { PageHero } from "@/components/layout/page-hero";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getCalcNakshatras } from "@/components/calculator/calc-data";
import { siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("checkout");
  return pageMetadata({ locale, path: "/checkout", title: t("metaTitle"), description: t("metaTitle"), noIndex: true });
}

export default async function CheckoutPage() {
  const t = await getTranslations("checkout");
  const th = await getTranslations("pageHero");
  return (
    <>
      <PageHero tone="dawn" compact eyebrow={th("checkoutEyebrow")} title={t("title")} />
      <div className="container-page pb-16 pt-4">
        <CheckoutForm nakshatras={getCalcNakshatras()} isDemo={siteConfig.demoMode} />
      </div>
    </>
  );
}
