import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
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
  return (
    <div className="container-page py-12 sm:py-16">
      <h1 className="mb-8 text-4xl">{t("title")}</h1>
      <CartView nakshatras={getCalcNakshatras()} />
    </div>
  );
}
