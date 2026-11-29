import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { FaqList } from "@/components/faq-list";
import { SectionHeading } from "@/components/ui/primitives";
import { faq } from "@/content/faq";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("home");
  return pageMetadata({
    locale,
    path: "/faq",
    title: t("faqTitle"),
    description: locale === "mr" ? "नक्षत्रे, नक्षत्र वृक्ष, गणक, किट, डिलिव्हरी आणि पेमेंट याबद्दलची उत्तरे." : "Answers about Nakshatras, Nakshatra trees, the calculator, the kit, delivery and payment.",
  });
}

export default async function FaqPage() {
  const locale = await rootLocale();
  const t = await getTranslations("home");
  return (
    <div className="container-page max-w-3xl py-12 sm:py-16">
      <SectionHeading as="h1" eyebrow={t("faqEyebrow")} title={t("faqTitle")} />
      <FaqList items={faq} locale={locale} />
    </div>
  );
}
