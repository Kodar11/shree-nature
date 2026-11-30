import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { ArrowRight, BookOpenCheck, Check, MoonStar, ScrollText, ShieldCheck, Users } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/primitives";
import { Reveal } from "@/components/motion/reveal";
import { Birds, ConstellationArc, DriftingLeaves, GrowingTree, Hills, StarField } from "@/components/art/illustrations";
import { NakshatraFinder } from "@/components/calculator/nakshatra-finder";
import { NakshatraMarquee } from "@/components/home/nakshatra-marquee";
import { getCalcNakshatras } from "@/components/calculator/calc-data";
import { FaqList } from "@/components/faq-list";
import { faq } from "@/content/faq";
import { COMPLETE_KIT } from "@/data/products";
import { nakshatras } from "@/data/nakshatras";
import { absoluteUrl, jsonLd, localizedPath, pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/config";
import { cn, pick } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("meta");
  return pageMetadata({ locale, path: "/", title: t("siteTitle"), description: t("siteDescription"), absoluteTitle: true });
}

export default async function HomePage() {
  const locale = await rootLocale();
  const t = await getTranslations("story");
  const tc = await getTranslations("common");
  const tb = await getTranslations("brand");
  const tm = await getTranslations("meta");
  const tn = await getTranslations("nakshatra");

  const proof = [1, 2, 3, 4].map((i) => ({ value: t(`proof${i}Value` as "proof1Value"), label: t(`proof${i}Label` as "proof1Label") }));

  const chapters = [
    {
      kicker: t("ch1Kicker"), title: t("ch1Title"), text: t("ch1Text"),
      art: (
        <div className="bg-night relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[1.75rem]">
          <StarField count={70} seed={4} />
          <ConstellationArc className="relative w-3/4" />
        </div>
      ),
    },
    {
      kicker: t("ch2Kicker"), title: t("ch2Title"), text: t("ch2Text"),
      art: (
        <div className="relative flex aspect-[4/3] items-end justify-center overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-[#f3ecd9] to-[#e4eadf]">
          <div className="absolute inset-x-0 top-6 flex justify-center opacity-40"><ConstellationArc className="w-40" glow={false} /></div>
          <GrowingTree className="relative z-10 mb-6 w-1/2" glow={false} />
          <Hills tone="day" className="absolute inset-x-0 bottom-0 h-20" />
        </div>
      ),
    },
    {
      kicker: t("ch3Kicker"), title: t("ch3Title"), text: t("ch3Text"),
      art: (
        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#f8f1e1] to-[#eadfc6]">
          <DriftingLeaves count={5} />
          <GrowingTree stage="sapling" className="relative w-1/2" />
        </div>
      ),
    },
    {
      kicker: t("ch4Kicker"), title: t("ch4Title"), text: t("ch4Text"),
      art: (
        <div className="relative flex aspect-[4/3] items-end justify-center overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-[#dfe9d6] via-[#eef2e6] to-[#f5f2e8]">
          <Birds className="absolute left-[12%] top-[14%] w-32 text-forest-600" />
          <GrowingTree className="relative z-10 mb-4 w-2/3" />
          <Hills tone="day" className="absolute inset-x-0 bottom-0 h-16" />
        </div>
      ),
    },
  ];

  const promises = [
    { icon: BookOpenCheck, title: t("promise1Title"), text: t("promise1Text") },
    { icon: ScrollText, title: t("promise2Title"), text: t("promise2Text") },
    { icon: ShieldCheck, title: t("promise3Title"), text: t("promise3Text") },
  ];

  const homeUrl = absoluteUrl(localizedPath(locale, "/"));
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${homeUrl}#webpage`,
        url: homeUrl,
        name: tm("siteTitle"),
        description: tm("siteDescription"),
        inLanguage: locale === "mr" ? "mr-IN" : "en-IN",
        isPartOf: { "@id": `${siteConfig.url}/#website` },
      },
      {
        "@type": "ItemList",
        name: tn("indexTitle"),
        numberOfItems: nakshatras.length,
        itemListElement: nakshatras.map((n) => ({
          "@type": "ListItem",
          position: n.number,
          name: `${pick(n.name, locale)} — ${pick(n.tree, locale)}`,
          url: absoluteUrl(localizedPath(locale, `/nakshatra/${n.slug}`)),
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />

      {/* ── 1. Hero — what Shree Nature is ─────────────────── */}
      <section className="bg-night relative -mt-[4.5rem] overflow-hidden pt-[4.5rem] text-cream sm:-mt-[4.75rem] sm:pt-[4.75rem]">
        <StarField count={90} seed={11} />
        <div className="container-page relative grid items-center gap-4 pb-4 pt-10 sm:pt-14 lg:grid-cols-[1.2fr_0.8fr] lg:pb-0 lg:pt-16">
          <div className="relative z-10">
            <p className="anim-rise flex max-w-xl items-center gap-3 font-serif text-base italic text-gold sm:text-lg">
              <span className="h-px w-8 shrink-0 bg-gold/70" aria-hidden />
              {tb("tagline")}
            </p>
            <h1 className="anim-rise text-balance mt-5 text-[2.5rem] leading-[1.06] text-cream sm:text-6xl lg:text-[4rem]" style={{ "--d": "120ms" } as React.CSSProperties}>
              {t("heroTitle")}
            </h1>
            <p className="anim-rise mt-5 max-w-2xl text-lg text-cream/80 sm:text-xl" style={{ "--d": "240ms" } as React.CSSProperties}>
              {t("heroLead")}
            </p>
            <div className="anim-rise mt-8 flex flex-col gap-3 sm:flex-row" style={{ "--d": "360ms" } as React.CSSProperties}>
              <a href="#find" className={cn(buttonVariants({ variant: "gold", size: "lg" }), "h-14 px-8 text-base")}>
                <MoonStar className="!size-4" aria-hidden /> {t("heroPrimary")}
              </a>
              <Link href="/nakshatra" className={cn(buttonVariants({ size: "lg" }), "h-14 border border-cream/25 bg-transparent px-8 text-base text-cream hover:bg-white/10")}>
                {t("heroSecondary")} <ArrowRight className="!size-4" aria-hidden />
              </Link>
            </div>
            <p className="anim-rise mt-6 flex items-center gap-2 text-sm text-cream/65" style={{ "--d": "480ms" } as React.CSSProperties}>
              <Check className="size-4 shrink-0 text-gold" aria-hidden /> {t("heroExplain")}
            </p>
          </div>
          <div className="relative mx-auto hidden w-full max-w-sm sm:block lg:max-w-none" aria-hidden>
            <ConstellationArc className="anim-float mx-auto w-2/3" />
            <GrowingTree className="mx-auto -mt-4 w-[72%]" />
          </div>
        </div>
        <Hills base="#f8f5ec" className="relative -mt-8 h-16 sm:-mt-20 sm:h-28" />
      </section>

      {/* ── 2. Nakshatra discovery — directly after the hero ── */}
      <section id="find" aria-labelledby="find-h" className="bg-dawn scroll-mt-24 border-b border-line/70 pb-20 pt-6 sm:pb-24 sm:pt-8">
        <div className="container-page">
          <Reveal className="mx-auto mb-8 max-w-2xl text-center">
            <Eyebrow>{t("findEyebrow")}</Eyebrow>
            <h2 id="find-h" className="text-balance text-3xl sm:text-5xl">{t("findTitle")}</h2>
            <p className="mt-4 text-lg text-charcoal/80">{t("findText")}</p>
          </Reveal>
          <NakshatraFinder items={getCalcNakshatras()} idPrefix="home" />
        </div>
      </section>

      {/* ── 3. Proof strip ──────────────────────────────────── */}
      <section className="pt-16 sm:pt-20">
        <div className="container-page">
          <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line shadow-[var(--shadow-soft)] lg:grid-cols-4">
            {proof.map((p, i) => (
              <Reveal as="li" key={p.label} delay={i * 90} className="bg-white p-5 sm:p-6">
                <p className="font-serif text-4xl text-forest sm:text-5xl">{p.value}</p>
                <p className="mt-1 text-sm text-muted sm:text-[0.95rem]">{p.label}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 4. What are Nakshatra trees? ────────────────────── */}
      <section id="story" className="scroll-mt-24 py-20 sm:py-28">
        <div className="container-page">
          <Reveal className="mx-auto mb-14 max-w-2xl text-center sm:mb-20">
            <Eyebrow>{t("storyEyebrow")}</Eyebrow>
            <h2 className="text-balance text-4xl sm:text-5xl">{t("storyTitle")}</h2>
          </Reveal>
          <ol className="space-y-16 sm:space-y-24">
            {chapters.map((c, i) => (
              <li key={c.kicker} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
                <Reveal variant={i % 2 ? "right" : "left"} className={cn(i % 2 && "md:order-2")}>
                  {c.art}
                </Reveal>
                <Reveal delay={150}>
                  <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-gold-700">{c.kicker}</p>
                  <h3 className="text-balance text-3xl sm:text-4xl">{c.title}</h3>
                  <p className="mt-4 max-w-lg text-lg text-charcoal/80">{c.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── 5. Explore all 27 (compact) ─────────────────────── */}
      <section className="overflow-hidden pb-20 sm:pb-24">
        <div className="container-page mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <Reveal className="max-w-xl">
            <Eyebrow>{t("exploreEyebrow")}</Eyebrow>
            <h2 className="text-4xl sm:text-5xl">{t("exploreTitle")}</h2>
            <p className="mt-3 text-lg text-muted">{t("exploreText")}</p>
          </Reveal>
          <Reveal delay={150}>
            <Link href="/nakshatra" className={buttonVariants({ variant: "secondary", size: "lg" })}>
              {t("exploreCta")} <ArrowRight aria-hidden />
            </Link>
          </Reveal>
        </div>
        <Reveal variant="fade">
          <NakshatraMarquee locale={locale} />
        </Reveal>
      </section>

      {/* ── 6. Promise ──────────────────────────────────────── */}
      <section className="container-page pb-20 sm:pb-28">
        <Reveal className="mx-auto mb-12 max-w-2xl text-center">
          <Eyebrow>{t("promiseEyebrow")}</Eyebrow>
          <h2 className="text-balance text-3xl sm:text-4xl">{t("promiseTitle")}</h2>
        </Reveal>
        <div className="grid gap-5 md:grid-cols-3">
          {promises.map((p, i) => (
            <Reveal key={p.title} delay={i * 120} className="card-lift rounded-[1.5rem] border border-line bg-white p-7">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-forest text-gold"><p.icon className="size-6" aria-hidden /></span>
              <h3 className="mt-5 text-xl">{p.title}</h3>
              <p className="mt-2 text-muted">{p.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── 7. The kit ──────────────────────────────────────── */}
      <section className="container-page pb-20 sm:pb-28">
        <div className="grid items-center gap-10 overflow-hidden rounded-[2rem] border border-line bg-white p-5 shadow-[var(--shadow-soft)] sm:p-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <Reveal variant="left" className="relative aspect-[3/2] overflow-hidden rounded-[1.5rem]">
            <Image src={COMPLETE_KIT.images[0].src} alt={pick(COMPLETE_KIT.images[0].alt, locale)} fill sizes="(min-width: 1024px) 45vw, 90vw" className="object-cover transition-transform duration-[2s] hover:scale-105" />
            <span className="absolute bottom-3 left-3 rounded-full bg-cream/95 px-3 py-1 text-xs font-semibold text-forest">{t("kitSample")}</span>
          </Reveal>
          <div>
            <Reveal>
              <Eyebrow>{t("kitEyebrow")}</Eyebrow>
              <h2 className="text-balance text-3xl sm:text-4xl">{t("kitTitle")}</h2>
              <p className="mt-4 text-lg text-charcoal/80">{t("kitText")}</p>
            </Reveal>
            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {COMPLETE_KIT.includedItems.slice(0, 6).map((item, i) => (
                <Reveal as="li" key={item.en} delay={150 + i * 80} className="flex gap-2.5 text-[0.97rem]">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-sage-100 text-forest"><Check className="size-3.5" aria-hidden /></span>
                  {pick(item, locale)}
                </Reveal>
              ))}
            </ul>
            <Reveal delay={500} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/products/complete-nakshatra-tree-kit" className={buttonVariants({ size: "lg" })}>
                {t("kitCta")} <ArrowRight aria-hidden />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── 8. Family ───────────────────────────────────────── */}
      <section className="bg-sage-100/60 py-20 sm:py-28">
        <div className="container-page grid items-center gap-10 md:grid-cols-2">
          <Reveal>
            <Eyebrow>{t("familyEyebrow")}</Eyebrow>
            <h2 className="text-balance text-3xl sm:text-5xl">{t("familyTitle")}</h2>
            <p className="mt-4 max-w-lg text-lg text-charcoal/80">{t("familyText")}</p>
            <Link href="/family-order" className={cn(buttonVariants({ size: "lg" }), "mt-8")}>
              <Users aria-hidden /> {t("familyCta")}
            </Link>
          </Reveal>
          <Reveal variant="fade" className="relative flex aspect-[5/3] items-end justify-center gap-1 overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-[#f3ecd9] to-[#e4eadf] px-4" aria-hidden>
            {[0.62, 0.9, 0.48, 0.75].map((scale, i) => (
              <div key={i} className="relative z-10 mb-8" style={{ width: `${scale * 26}%` }}>
                <GrowingTree className="w-full" glow={false} />
              </div>
            ))}
            <Hills tone="day" className="absolute inset-x-0 bottom-0 h-14" />
          </Reveal>
        </div>
      </section>

      {/* ── 9. FAQ ──────────────────────────────────────────── */}
      <section className="container-page max-w-3xl py-20 sm:py-24">
        <Reveal className="mb-8 text-center">
          <h2 className="text-3xl sm:text-4xl">{t("faqTitle")}</h2>
        </Reveal>
        <Reveal>
          <FaqList items={faq.filter((f) => f.featured).slice(0, 5)} locale={locale} />
          <p className="mt-6 text-center">
            <Link href="/faq" className="inline-flex items-center gap-1.5 font-semibold text-forest underline underline-offset-4">
              {tc("learnMore")} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </p>
        </Reveal>
      </section>
    </>
  );
}
