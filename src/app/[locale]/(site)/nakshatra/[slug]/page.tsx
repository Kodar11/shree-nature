import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { ArrowLeft, ArrowRight, BookOpen, Globe2, Info, Leaf, MoonStar, ScrollText, ShieldAlert, Sprout, TreePine, Users } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getNakshatra, getNakshatraByNumber, nakshatras } from "@/data/nakshatras";
import { getSource } from "@/data/sources";
import { articlesForNakshatra } from "@/content/journal";
import { TreeImage } from "@/components/nakshatra/tree-image";
import { Hills, StarField } from "@/components/art/illustrations";
import { Reveal } from "@/components/motion/reveal";
import { FactList, TagBadge } from "@/components/nakshatra/fact-list";
import { OrderTreeButton } from "@/components/nakshatra/order-tree-button";
import { RichText } from "@/components/rich-text";
import { Callout } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";
import { absoluteUrl, jsonLd, localizedPath, pageMetadata } from "@/lib/seo";
import { cn, localDigits, pick } from "@/lib/utils";

export function generateStaticParams() {
  return nakshatras.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/nakshatra/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = await rootLocale();
  const n = getNakshatra(slug);
  if (!n) return {};
  const title =
    locale === "mr"
      ? `${n.name.mr} नक्षत्र आणि ${n.tree.mr} वृक्ष`
      : `${n.name.en} Nakshatra and its tree: ${n.tree.en.split(",")[0]} (${n.tree.botanicalName})`;
  return pageMetadata({
    locale,
    path: `/nakshatra/${n.slug}`,
    title,
    description: pick(n.summary.tree, locale).replace(/\*/g, ""),
    type: "article",
  });
}

export default async function NakshatraPage({ params }: PageProps<"/[locale]/nakshatra/[slug]">) {
  const { slug } = await params;
  const locale = await rootLocale();
  const n = getNakshatra(slug);
  if (!n) notFound();
  const t = await getTranslations("nakshatra");
  const tc = await getTranslations("common");
  const tj = await getTranslations("journal");

  const prev = getNakshatraByNumber(n.number === 1 ? 27 : n.number - 1)!;
  const next = getNakshatraByNumber(n.number === 27 ? 1 : n.number + 1)!;
  const treeName = pick(n.tree, locale);
  const related = articlesForNakshatra(n.slug);

  const summary = [
    { icon: MoonStar, title: t("summaryIntro"), text: pick(n.summary.intro, locale) },
    { icon: TreePine, title: t("summaryTree"), text: pick(n.summary.tree, locale) },
    { icon: ScrollText, title: t("summaryTradition"), text: pick(n.summary.tradition, locale) },
    { icon: Globe2, title: t("summaryEcology"), text: pick(n.summary.ecology, locale) },
  ];

  const sections = [
    { id: "nakshatra", title: t("sectionNakshatra"), facts: n.sections.nakshatra, icon: MoonStar },
    { id: "identity", title: t("sectionIdentity"), facts: n.sections.identity, icon: TreePine },
    { id: "culture", title: t("sectionCultural"), facts: n.sections.cultural, icon: ScrollText },
    { id: "botany", title: t("sectionBotanical"), facts: n.sections.botanical, icon: Leaf },
    { id: "cultivation", title: t("sectionCultivation"), facts: n.sections.cultivation, icon: Sprout },
    { id: "uses", title: t("sectionUses"), facts: n.sections.uses, icon: Info },
    { id: "ecology", title: t("sectionEcology"), facts: n.sections.ecology, icon: Globe2 },
  ];

  const url = absoluteUrl(localizedPath(locale, `/nakshatra/${n.slug}`));
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: tc("home"), item: absoluteUrl(localizedPath(locale, "/")) },
          { "@type": "ListItem", position: 2, name: t("indexTitle"), item: absoluteUrl(localizedPath(locale, "/nakshatra")) },
          { "@type": "ListItem", position: 3, name: pick(n.name, locale), item: url },
        ],
      },
      {
        "@type": "Article",
        headline: `${pick(n.name, locale)} — ${treeName}`,
        inLanguage: locale === "mr" ? "mr-IN" : "en-IN",
        mainEntityOfPage: url,
        about: { "@type": "Thing", name: n.tree.botanicalName },
        publisher: { "@id": `${absoluteUrl("/")}/#organization` },
      },
    ],
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />

      {/* Header */}
      <header className="bg-night relative -mt-[4.5rem] overflow-hidden pt-[4.5rem] text-cream sm:-mt-[4.75rem] sm:pt-[4.75rem]">
        <StarField count={70} seed={n.number * 13} />
        <div className="container-page relative grid gap-10 pb-8 pt-10 sm:pt-14 lg:grid-cols-[1fr_1.05fr] lg:items-center">
          <div>
            <nav aria-label="Breadcrumb" className="anim-rise mb-5 text-sm text-cream/60">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li><Link href="/" className="hover:text-cream hover:underline">{tc("home")}</Link></li>
                <li aria-hidden>/</li>
                <li><Link href="/nakshatra" className="hover:text-cream hover:underline">{t("indexTitle")}</Link></li>
              </ol>
            </nav>
            <div className="anim-rise mb-4 flex flex-wrap items-center gap-2" style={{ "--d": "80ms" } as React.CSSProperties}>
              <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-forest-900">{t("number", { number: localDigits(n.number, locale) })}</span>
              <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-xs text-cream/85">{t("rashi")}: {pick(n.rashi, locale)}</span>
              <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-xs text-cream/85">{t("deity")}: {pick(n.deity, locale)}</span>
              {n.contentStatus === "needs-review" ? <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-700">{t("statusReview")}</span> : null}
            </div>
            <h1 className="anim-rise text-5xl text-cream sm:text-6xl" style={{ "--d": "160ms" } as React.CSSProperties}>
              {pick(n.name, locale)}
              <span className="ml-3 align-middle font-sans text-xl font-normal text-cream/55" lang={locale === "mr" ? "en" : "mr"}>
                {locale === "mr" ? n.name.en : n.name.mr}
              </span>
            </h1>
            <div className="gold-rule anim-rise my-6 w-28" style={{ "--d": "240ms" } as React.CSSProperties} />
            <p className="anim-rise text-xs font-semibold uppercase tracking-[0.16em] text-gold" style={{ "--d": "320ms" } as React.CSSProperties}>{t("summaryTree")}</p>
            <p className="anim-rise mt-1 font-serif text-3xl leading-tight text-cream sm:text-4xl" style={{ "--d": "400ms" } as React.CSSProperties}>
              <span lang="mr">{n.tree.mr}</span>
              <span className="block text-xl text-cream/75 sm:text-2xl" lang="en">{n.tree.en}</span>
            </p>
            <dl className="anim-rise mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-[0.97rem]" style={{ "--d": "480ms" } as React.CSSProperties}>
              <dt className="text-cream/55">{t("botanicalName")}</dt>
              <dd className="italic text-cream">{n.tree.botanicalName}</dd>
              <dt className="text-cream/55">{t("family")}</dt>
              <dd className="text-cream/90">{n.tree.family}</dd>
              <dt className="text-cream/55">{t("type")}</dt>
              <dd className="text-cream/90">{n.tree.type.map((x) => pick(x, locale)).join(", ")}</dd>
              {n.tree.sanskrit ? (
                <>
                  <dt className="text-cream/55">{t("sanskrit")}</dt>
                  <dd lang="sa" className="text-cream/90">{n.tree.sanskrit}</dd>
                </>
              ) : null}
            </dl>
            {n.tree.botanicalNote ? <p className="mt-3 max-w-xl text-sm text-cream/60"><RichText text={pick(n.tree.botanicalNote, locale)} /></p> : null}
            <div className="anim-rise mt-8 flex flex-col gap-3 sm:flex-row" style={{ "--d": "560ms" } as React.CSSProperties}>
              <OrderTreeButton slug={n.slug} label={t("ctaButton")} variant="gold" />
              <Link href="/family-order" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cream/30 px-7 font-semibold text-cream hover:bg-white/10">
                <Users className="size-4" aria-hidden /> {t("ctaFamily")}
              </Link>
            </div>
          </div>
          <TreeImage nakshatra={n} locale={locale} size="hero" priority className="aspect-[4/3] rounded-[1.75rem] border border-white/10 shadow-2xl" />
        </div>
        <Hills base="#f5f2e8" className="relative h-12 sm:h-20" />
      </header>

      <div className="container-page py-10 sm:py-14">
        {n.sourceVerification === "conflicting" ? (
          <Callout tone="gold" icon={<ShieldAlert />} title={t("conflictTitle")} className="mb-8">
            <p>{t("conflictText")}</p>
            <p className="mt-2 text-[0.95rem]">{pick(n.sourceComparison, locale)}</p>
          </Callout>
        ) : null}
        {n.safety ? (
          <Callout tone="danger" icon={<ShieldAlert />} title={t("safety")} className="mb-8">
            {pick(n.safety, locale)}
          </Callout>
        ) : null}

        {/* Four-point summary */}
        <section aria-labelledby="summary">
          <h2 id="summary" className="mb-5 text-2xl sm:text-3xl">{t("summaryTitle")}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {summary.map((s, i) => (
              <Reveal key={s.title} delay={i * 90} className="card-lift rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-soft)]">
                <s.icon className="size-6 text-gold-700" aria-hidden />
                <h3 className="mt-3 text-lg">{s.title}</h3>
                <p className="mt-1 text-[0.97rem] text-charcoal/90"><RichText text={s.text} /></p>
              </Reveal>
            ))}
          </div>
        </section>

        <div className="mt-12 grid gap-10 lg:grid-cols-[14rem_1fr]">
          {/* In-page navigation */}
          <nav aria-label="Sections" className="hidden lg:block">
            <ul className="sticky top-28 space-y-1 text-sm">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="block rounded-lg px-3 py-2 text-muted hover:bg-white hover:text-forest">{s.title}</a>
                </li>
              ))}
              <li><a href="#sources" className="block rounded-lg px-3 py-2 text-muted hover:bg-white hover:text-forest">{t("sectionSources")}</a></li>
            </ul>
          </nav>

          <div className="min-w-0 space-y-10">
            {locale === "en" && n.translation.en === "draft" ? (
              <p className="flex items-start gap-2 text-sm text-muted"><Info className="mt-0.5 size-4 shrink-0" aria-hidden /> {t("translationDraft")}</p>
            ) : null}

            {sections.map((s) => (
              <Reveal as="section" key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-28">
                <h2 id={`${s.id}-h`} className="mb-4 flex items-center gap-2.5 text-2xl">
                  <s.icon className="size-6 text-gold-700" aria-hidden /> {s.title}
                </h2>
                <FactList facts={s.facts} locale={locale} />
                {s.id === "uses" ? <p className="mt-4 text-sm text-muted">{t("notMedical")}</p> : null}
                {s.id === "culture" && (n.alternativeTrees || n.kshemkarTree) ? (
                  <dl className="mt-5 grid gap-3 rounded-2xl bg-white p-4 text-[0.97rem] sm:grid-cols-2">
                    {n.alternativeTrees ? (
                      <div className="sm:col-span-2">
                        <dt className="font-semibold text-forest">{t("alternatives")}</dt>
                        <dd><RichText text={pick(n.alternativeTrees, locale)} /></dd>
                      </div>
                    ) : null}
                    {n.kshemkarTree ? (
                      <div>
                        <dt className="font-semibold text-forest">{t("kshemkar")} <TagBadge tag="traditional" /></dt>
                        <dd lang="mr">{n.kshemkarTree}</dd>
                      </div>
                    ) : null}
                    {n.dharyaushadhi ? (
                      <div>
                        <dt className="font-semibold text-forest">{t("dharya")} <TagBadge tag="traditional" /></dt>
                        <dd lang="mr">{n.dharyaushadhi}</dd>
                      </div>
                    ) : null}
                  </dl>
                ) : null}
              </Reveal>
            ))}

            {/* Sources */}
            <section id="sources" aria-labelledby="sources-h" className="scroll-mt-28 rounded-[var(--radius-card)] border border-line bg-white p-6">
              <h2 id="sources-h" className="mb-4 flex items-center gap-2.5 text-2xl">
                <BookOpen className="size-6 text-gold-700" aria-hidden /> {t("sectionSources")}
              </h2>
              <p className="mb-2 font-semibold text-forest">{t("sourceComparison")}</p>
              <p className="mb-5 text-[0.97rem]">{pick(n.sourceComparison, locale)}</p>
              <ol className="list-decimal space-y-3 pl-5 text-[0.95rem]">
                {n.sources.map((ref) => {
                  const src = getSource(ref.sourceId);
                  if (!src) return null;
                  return (
                    <li key={ref.sourceId}>
                      <span className="font-semibold">{src.title}</span>
                      {src.author ? <span className="text-muted"> — {src.author}</span> : null}
                      {ref.detail ? <span> · {pick(ref.detail, locale)}</span> : null}
                      {ref.url ?? src.url ? (
                        <>
                          {" "}
                          <a href={ref.url ?? src.url} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-forest underline">
                            {(ref.url ?? src.url)!.replace(/^https?:\/\//, "")}
                          </a>
                        </>
                      ) : null}
                      {src.note ? <p className="mt-0.5 text-sm text-muted">{pick(src.note, locale)}</p> : null}
                    </li>
                  );
                })}
              </ol>
              <div className="mt-6 border-t border-line pt-4 text-sm text-muted">
                <p className="mb-2 font-semibold text-forest">{t("legendTitle")}</p>
                <ul className="space-y-1.5">
                  <li><TagBadge tag="traditional" /> {t("legendTraditional")}</li>
                  <li><TagBadge tag="researching" /> {t("legendResearching")}</li>
                </ul>
              </div>
            </section>

            {related.length > 0 ? (
              <section aria-labelledby="related-h">
                <h2 id="related-h" className="mb-4 text-2xl">{t("related")}</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {related.map((a) => (
                    <li key={a.slug}>
                      <Link href={`/journal/${a.slug}`} className="block h-full rounded-2xl border border-line bg-white p-4 hover:border-forest/40">
                        <span className="text-sm text-gold-700">{tj(`categories.${a.category}`)}</span>
                        <span className="mt-1 block font-serif text-lg text-forest">{locale === "mr" && a.title.mr ? a.title.mr : a.title.en}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </div>

        {/* CTA */}
        <section className="mt-14 overflow-hidden rounded-[2rem] bg-forest p-8 text-cream sm:p-12">
          <div className="max-w-2xl">
            <h2 className="text-3xl text-cream">{t("ctaTitle", { tree: treeName.split(" / ")[0].split(",")[0] })}</h2>
            <p className="mt-3 text-lg text-cream/85">{t("ctaText")}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <OrderTreeButton slug={n.slug} label={t("ctaButton")} variant="gold" />
              <Link href="/products/complete-nakshatra-tree-kit" className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "border-cream/40 bg-transparent text-cream hover:bg-white/10")}>
                {tc("learnMore")}
              </Link>
            </div>
          </div>
        </section>

        {/* Prev / next */}
        <nav aria-label="Nakshatra" className="mt-10 flex items-center justify-between gap-4">
          <Link href={`/nakshatra/${prev.slug}`} className="group flex items-center gap-2 rounded-full px-3 py-2 text-forest hover:bg-white">
            <ArrowLeft className="size-4" aria-hidden />
            <span><span className="block text-xs text-muted">{t("prev")}</span>{pick(prev.name, locale)}</span>
          </Link>
          <Link href={`/nakshatra/${next.slug}`} className="group flex items-center gap-2 rounded-full px-3 py-2 text-right text-forest hover:bg-white">
            <span><span className="block text-xs text-muted">{t("next")}</span>{pick(next.name, locale)}</span>
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </nav>
      </div>
    </article>
  );
}
