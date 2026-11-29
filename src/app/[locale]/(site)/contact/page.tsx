import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { Mail, Phone, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { OwnerText } from "@/components/owner-text";
import { Card, SectionHeading } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("contact");
  return pageMetadata({ locale, path: "/contact", title: t("metaTitle"), description: t("intro") });
}

export default async function ContactPage() {
  const t = await getTranslations("contact");
  return (
    <div className="container-page py-12 sm:py-16">
      <SectionHeading as="h1" title={t("title")} intro={t("intro")} />
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <Card className="relative p-5 sm:p-7"><ContactForm /></Card>
        <Card className="h-fit space-y-4 p-6">
          <p className="flex gap-3"><Mail className="mt-1 size-5 shrink-0 text-gold-700" aria-hidden /> <span><OwnerText text="{{OWNER:supportEmail}}" /></span></p>
          <p className="flex gap-3"><Phone className="mt-1 size-5 shrink-0 text-gold-700" aria-hidden /> <span><OwnerText text="{{OWNER:supportPhone}}" /></span></p>
          <p className="flex gap-3"><MapPin className="mt-1 size-5 shrink-0 text-gold-700" aria-hidden /> <span><OwnerText text="{{OWNER:legalName}}, {{OWNER:address}}" /></span></p>
        </Card>
      </div>
    </div>
  );
}
