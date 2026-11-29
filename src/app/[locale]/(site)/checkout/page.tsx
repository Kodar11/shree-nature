import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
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
  return (
    <div className="container-page py-12 sm:py-16">
      <h1 className="mb-8 text-4xl">{t("title")}</h1>
      <CheckoutForm nakshatras={getCalcNakshatras()} isDemo={siteConfig.demoMode} />
    </div>
  );
}
