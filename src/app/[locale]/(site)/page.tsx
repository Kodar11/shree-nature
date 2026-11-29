import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { ArrowRight, Leaf, Lock, MoonStar, Sprout, TreePine, Users, Bird, HeartHandshake, Package } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Badge, Callout, SectionHeading } from "@/components/ui/primitives";
import { Logo } from "@/components/layout/logo";
import { NakshatraBrowser } from "@/components/nakshatra/nakshatra-browser";
import { buildBrowserEntries } from "@/components/nakshatra/browser-entries";
import { FaqList } from "@/components/faq-list";
import { faq } from "@/content/faq";
import { COMPLETE_KIT } from "@/data/products";
import { pageMetadata } from "@/lib/seo";
import { cn, pick } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("meta");
  return pageMetadata({ locale, path: "/", title: t("siteTitle"), description: t("siteDescription"), absoluteTitle: true });
}

export default async function HomePage() {
  const locale = await rootLocale();
  const t = await getTranslations("home");
  const tCalc = await getTranslations("calculator");
  const tCommon = await getTranslations("common");

  const steps = [
    { icon: MoonStar, title: t("step1Title"), text: t("step1Text") },
    { icon: TreePine, title: t("step2Title"), text: t("step2Text") },
    { icon: Sprout, title: t("step3Title"), text: t("step3Text") },
  ];
  const reasons = [
    { icon: HeartHandshake, title: t("why1Title"), text: t("why1Text") },
    { icon: Users, title: t("why2Title"), text: t("why2Text") },
    { icon: Bird, title: t("why3Title"), text: t("why3Text") },
    { icon: Leaf, title: t("why4Title"), text: t("why4Text") },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-forest text-cream">
        <div className="star-field absolute inset-0 opacity-60" aria-hidden />
        <div className="container-page relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-gold">{t("heroEyebrow")}</p>
            <h1 className="text-4xl text-cream sm:text-5xl lg:text-[3.6rem]">{t("heroTitle")}</h1>
            <p className="mt-5 max-w-xl text-lg text-cream/85 sm:text-xl">{t("heroLead")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/discover" className={cn(buttonVariants({ variant: "gold", size: "lg" }))}>
                {t("heroPrimary")} <ArrowRight aria-hidden />
              </Link>
              <Link href="/nakshatra" className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "border-cream/40 bg-transparent text-cream hover:bg-white/10 hover:border-cream")}>
                {t("heroSecondary")}
              </Link>
            </div>
            <div className="mt-10 max-w-xl rounded-2xl border border-white/15 bg-white/5 p-5">
              <p className="font-serif text-lg text-gold">{t("heroExplainTitle")}</p>
              <p className="mt-1 text-cream/85">{t("heroExplain")}</p>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-white/15 shadow-2xl">
              <Image
                src={COMPLETE_KIT.images[0].src}
                alt={pick(COMPLETE_KIT.images[0].alt, locale)}
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-cover"
              />
              <Badge tone="neutral" className="absolute left-3 top-3 bg-cream/90">{tCommon("sampleImage")}</Badge>
            </div>
            <div className="absolute -bottom-6 -left-4 hidden rounded-full border-4 border-forest bg-forest shadow-xl sm:block">
              <Logo size={104} />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container-page py-16 sm:py-20">
        <SectionHeading eyebrow={t("stepsEyebrow")} title={t("stepsTitle")} align="center" />
        <ol className="grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="relative rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-full bg-sage-100 text-forest">
                  <s.icon className="size-6" aria-hidden />
                </span>
                <span className="font-serif text-4xl text-gold/70" aria-hidden>
                  {i + 1}
                </span>
              </div>
              <h3 className="text-xl">{s.title}</h3>
              <p className="mt-2 text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Discover */}
      <section className="bg-sage-100/60">
        <div className="container-page grid items-center gap-8 py-16 sm:py-20 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow={t("discoverEyebrow")} title={t("discoverTitle")} intro={t("discoverText")} />
            <div className="-mt-2 flex flex-wrap items-center gap-3">
              <Link href="/discover" className={buttonVariants({ size: "lg" })}>
                <MoonStar aria-hidden /> {t("discoverCta")}
              </Link>
              <p className="text-muted">
                {t("discoverKnow")}{" "}
                <Link href="/nakshatra" className="font-semibold text-forest underline">
                  {t("discoverPick")}
                </Link>
              </p>
            </div>
          </div>
          <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
            <div className="flex items-start gap-3">
              <Lock className="mt-1 size-5 shrink-0 text-forest" aria-hidden />
              <p className="text-charcoal/90">{tCalc("privacy")}</p>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 text-center text-sm" aria-hidden>
              {["dateLabel", "timeLabel", "placeLabel"].map((k) => (
                <div key={k} className="rounded-xl border border-dashed border-line px-2 py-4 text-muted">
                  {tCalc(k)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 27 trees */}
      <section className="container-page py-16 sm:py-20" id="trees">
        <SectionHeading eyebrow={t("treesEyebrow")} title={t("treesTitle")} intro={t("treesIntro")} />
        <NakshatraBrowser entries={buildBrowserEntries(locale, false)} compact />
      </section>

      {/* Why */}
      <section className="bg-white">
        <div className="container-page py-16 sm:py-20">
          <SectionHeading eyebrow={t("whyEyebrow")} title={t("whyTitle")} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((r) => (
              <div key={r.title} className="rounded-[var(--radius-card)] bg-cream p-6">
                <r.icon className="size-7 text-forest-600" aria-hidden />
                <h3 className="mt-4 text-xl">{r.title}</h3>
                <p className="mt-2 text-muted">{r.text}</p>
              </div>
            ))}
          </div>
          <Callout className="mt-8" tone="gold">{t("whyNote")}</Callout>
        </div>
      </section>

      {/* Kit */}
      <section className="container-page py-16 sm:py-20">
        <div className="grid items-center gap-10 overflow-hidden rounded-[2rem] border border-line bg-white p-6 shadow-[var(--shadow-soft)] sm:p-10 lg:grid-cols-2">
          <div className="relative aspect-[3/2] overflow-hidden rounded-2xl">
            <Image src={COMPLETE_KIT.images[1].src} alt={pick(COMPLETE_KIT.images[1].alt, locale)} fill sizes="(min-width: 1024px) 45vw, 90vw" className="object-cover" />
          </div>
          <div>
            <SectionHeading eyebrow={t("kitEyebrow")} title={t("kitTitle")} intro={t("kitText")} />
            <ul className="-mt-2 mb-6 grid gap-2 sm:grid-cols-2">
              {COMPLETE_KIT.includedItems.slice(0, 6).map((item) => (
                <li key={item.en} className="flex gap-2 text-[0.97rem]">
                  <Package className="mt-1 size-4 shrink-0 text-gold-700" aria-hidden /> {pick(item, locale)}
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/products/complete-nakshatra-tree-kit" className={buttonVariants({ size: "lg" })}>
                {t("kitCta")}
              </Link>
              <Link href="/family-order" className={buttonVariants({ variant: "secondary", size: "lg" })}>
                <Users aria-hidden /> {t("kitFamilyCta")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="bg-forest text-cream">
        <div className="container-page grid items-center gap-8 py-16 sm:py-20 md:grid-cols-[auto_1fr]">
          <Logo size={140} className="mx-auto" />
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-gold">{t("storyEyebrow")}</p>
            <h2 className="text-3xl text-cream sm:text-4xl">{t("storyTitle")}</h2>
            <p className="mt-4 text-lg text-cream/85">{t("storyText")}</p>
            <Link href="/about" className={cn(buttonVariants({ variant: "onDark" }), "mt-6")}>
              {t("storyCta")}
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-page py-16 sm:py-20">
        <SectionHeading eyebrow={t("faqEyebrow")} title={t("faqTitle")} align="center" />
        <div className="mx-auto max-w-3xl">
          <FaqList items={faq.filter((f) => f.featured)} locale={locale} />
          <div className="mt-6 text-center">
            <Link href="/faq" className={buttonVariants({ variant: "secondary" })}>
              {t("faqCta")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
