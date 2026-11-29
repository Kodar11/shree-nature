import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { Mail, MapPin, Phone, UserRound } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { OwnerText } from "@/components/owner-text";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { InstagramIcon } from "@/components/art/instagram-icon";
import { Card } from "@/components/ui/primitives";
import { businessIdentity, siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("contact");
  return pageMetadata({ locale, path: "/contact", title: t("metaTitle"), description: t("intro") });
}

export default async function ContactPage() {
  const t = await getTranslations("contact");
  const th = await getTranslations("pageHero");
  const tx = await getTranslations("footerExtra");
  const tel = siteConfig.supportPhone?.replace(/[^\d+]/g, "");
  const details = [
    { icon: Mail, label: siteConfig.supportEmail, href: `mailto:${siteConfig.supportEmail}` },
    { icon: Phone, label: `${siteConfig.supportPhone} · ${tx("call")}`, href: `tel:${tel}` },
    { icon: null, label: `@${siteConfig.instagram.handle}`, href: siteConfig.instagram.url },
    { icon: UserRound, label: tx("founder", { name: businessIdentity.ownerName }), href: null },
  ];
  return (
    <>
      <PageHero eyebrow={th("contactEyebrow")} title={t("title")} intro={t("intro")} compact />
      <div className="container-page grid gap-8 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr]">
        <Reveal>
          <Card className="relative p-5 sm:p-8"><ContactForm /></Card>
        </Reveal>
        <Reveal delay={150}>
          <Card className="h-fit space-y-4 p-6 sm:p-7">
            {details.map((d) => {
              const icon = d.icon ? <d.icon className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden /> : <InstagramIcon className="mt-0.5 size-5 shrink-0 text-gold-700" />;
              return d.href ? (
                <a key={d.label} href={d.href} target={d.href.startsWith("http") ? "_blank" : undefined} rel={d.href.startsWith("http") ? "noopener noreferrer" : undefined} className="flex gap-3 text-forest hover:underline">
                  {icon} <span>{d.label}</span>
                </a>
              ) : (
                <p key={d.label} className="flex gap-3">{icon} <span>{d.label}</span></p>
              );
            })}
            <p className="flex gap-3 text-sm text-muted">
              <MapPin className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden />
              <span><OwnerText text="{{OWNER:legalName}}, {{OWNER:address}}" /></span>
            </p>
          </Card>
        </Reveal>
      </div>
    </>
  );
}
