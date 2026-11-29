import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { PageHero } from "@/components/layout/page-hero";
import { CartView } from "@/components/cart/cart-view";
import { getCalcNakshatras } from "@/components/calculator/calc-data";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("cart");
  return pageMetadata({ locale, path: "/cart", title: t("metaTitle"), description: t("metaTitle"), noIndex: true });
}

export default async function CartPage() {
  const t = await getTranslations("cart");
  const th = await getTranslations("pageHero");
  return (
    <>
      <PageHero tone="dawn" compact eyebrow={th("cartEyebrow")} title={t("title")} />
      <div className="container-page pb-16 pt-4">
        <CartView nakshatras={getCalcNakshatras()} />
      </div>
    </>
  );
}
