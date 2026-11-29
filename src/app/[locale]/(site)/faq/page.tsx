import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { FaqList } from "@/components/faq-list";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { faq } from "@/content/faq";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("home");
  return pageMetadata({
    locale,
    path: "/faq",
    title: t("faqTitle"),
    description: locale === "mr" ? "नक्षत्रे, नक्षत्र वृक्ष, नक्षत्र शोधक, किट, डिलिव्हरी आणि पेमेंट — तुमच्या नेहमीच्या प्रश्नांची उत्तरे." : "Answers about Nakshatras, Nakshatra trees, the calculator, the kit, delivery and payment.",
  });
}

export default async function FaqPage() {
  const locale = await rootLocale();
  const t = await getTranslations("home");
  const th = await getTranslations("pageHero");
  return (
    <>
      <PageHero eyebrow={th("faqEyebrow")} title={t("faqTitle")} compact />
      <div className="container-page max-w-3xl py-12 sm:py-16">
        <Reveal><FaqList items={faq} locale={locale} /></Reveal>
      </div>
    </>
  );
}
