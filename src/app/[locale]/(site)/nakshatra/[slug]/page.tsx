import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, Globe2, Info, Leaf, MoonStar, ScrollText, ShieldAlert, Sprout, TreePine, Users } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getNakshatra, getNakshatraByNumber, nakshatras, type Nakshatra } from "@/data/nakshatras";
import { getSource } from "@/data/sources";
import { articlesForNakshatra } from "@/content/journal";
import { TreeImage } from "@/components/nakshatra/tree-image";
import { ChapterNav } from "@/components/nakshatra/chapter-nav";
import { Hills, StarField } from "@/components/art/illustrations";
import { NakshatraRing } from "@/components/art/nakshatra-ring";
import { Reveal } from "@/components/motion/reveal";
import { FactList, TagBadge } from "@/components/nakshatra/fact-list";
import { OrderTreeButton } from "@/components/nakshatra/order-tree-button";
import { RichText } from "@/components/rich-text";
import { Callout } from "@/components/ui/primitives";
import { absoluteUrl, jsonLd, localizedPath, pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/config";
import { localDigits, pick } from "@/lib/utils";

export function generateStaticParams() {
  return nakshatras.map((n) => ({ slug: n.slug }));
}

/** Short tree name for titles: "Sacred fig, Peepal" → "Sacred fig". */
function shortTree(n: Nakshatra, locale: string) {
  return pick(n.tree, locale).split(/[,/]/)[0].trim();
}


export async function generateMetadata({ params }: PageProps<"/[locale]/nakshatra/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = await rootLocale();
  const n = getNakshatra(slug);
  if (!n) return {};
  const t = await getTranslations("nakshatra");
  const vars = { name: pick(n.name, locale), tree: shortTree(n, locale), botanical: n.tree.botanicalName, number: localDigits(n.number, locale) };
  return pageMetadata({
    locale,
    path: `/nakshatra/${n.slug}`,
    title: t("metaTitle", vars),
    description: t("metaDescription", vars),
    image: n.image?.src,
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
  const name = pick(n.name, locale);
  const other = locale === "mr" ? "en" : "mr";
  const num = (x: number) => localDigits(x, locale);
  const related = articlesForNakshatra(n.slug);

  const chapters = [
    { id: "nakshatra", title: t("ch1"), icon: MoonStar },
    { id: "tradition", title: t("ch2"), icon: ScrollText },
    { id: "tree", title: t("ch3"), icon: TreePine },
    { id: "discover-tree", title: t("ch4"), icon: Leaf },
    { id: "nature", title: t("ch5"), icon: Globe2 },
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
          { "@type": "ListItem", position: 3, name, item: url },
        ],
      },
      {
        "@type": "Article",
        headline: `${name} — ${pick(n.tree, locale)}`,
        description: t("metaDescription", { name, tree: shortTree(n, locale), botanical: n.tree.botanicalName, number: num(n.number) }),
        inLanguage: locale === "mr" ? "mr-IN" : "en-IN",
        mainEntityOfPage: url,
        isPartOf: { "@id": `${siteConfig.url}/#website` },
        about: [
          { "@type": "Thing", name: `${n.name.en} Nakshatra`, alternateName: n.name.mr },
          { "@type": "Taxon", name: n.tree.botanicalName, taxonRank: "species", alternateName: [n.tree.mr, n.tree.en, ...(n.tree.sanskrit ? [n.tree.sanskrit] : [])] },
        ],
        ...(n.image ? { image: absoluteUrl(n.image.src) } : {}),
        publisher: { "@id": `${siteConfig.url}/#organization` },
      },
    ],
  };

  const chapterHead = (i: number) => {
    const c = chapters[i];
    return (
      <header className="mb-6">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-gold-700">
          <span className="flex size-8 items-center justify-center rounded-full bg-forest text-gold"><c.icon className="size-4" aria-hidden /></span>
          {t("chapter", { n: num(i + 1) })}
        </p>
        <h2 id={`${c.id}-h`} className="mt-3 text-balance text-3xl sm:text-4xl">{c.title}</h2>
      </header>
    );
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />

      {/* ── Opening ─────────────────────────────────────────── */}
      <header className="bg-night relative -mt-[4.5rem] overflow-hidden pt-[4.5rem] text-cream sm:-mt-[4.75rem] sm:pt-[4.75rem]">
        <StarField count={70} seed={n.number * 13} />
        <div className="container-page relative grid gap-8 pb-6 pt-10 sm:pt-14 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
          <div>
            <nav aria-label="Breadcrumb" className="anim-rise mb-5 text-sm text-cream/60">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li><Link href="/" className="hover:text-cream hover:underline">{tc("home")}</Link></li>
                <li aria-hidden>/</li>
                <li><Link href="/nakshatra" className="hover:text-cream hover:underline">{t("indexTitle")}</Link></li>
              </ol>
            </nav>
            <div className="anim-rise mb-4 flex flex-wrap items-center gap-2" style={{ "--d": "80ms" } as React.CSSProperties}>
              <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-forest-900">{t("position", { number: num(n.number) })}</span>
              <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-xs text-cream/85">{t("rashi")}: {pick(n.rashi, locale)}</span>
              <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-xs text-cream/85">{t("deity")}: {pick(n.deity, locale)}</span>
              {n.contentStatus === "needs-review" ? <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-700">{t("statusReview")}</span> : null}
            </div>
            <h1 className="anim-rise text-5xl text-cream sm:text-7xl" style={{ "--d": "160ms" } as React.CSSProperties}>
              {name}
              <span className="ml-3 align-middle font-sans text-xl font-normal text-cream/55 sm:text-2xl" lang={other}>{n.name[other]}</span>
            </h1>
            <p className="anim-rise mt-5 max-w-2xl text-lg text-cream/80 sm:text-xl" style={{ "--d": "240ms" } as React.CSSProperties}>
              <RichText text={pick(n.summary.intro, locale)} />
            </p>
            <div className="gold-rule anim-rise my-6 w-28" style={{ "--d": "320ms" } as React.CSSProperties} />
            <p className="anim-rise text-xs font-semibold uppercase tracking-[0.16em] text-gold" style={{ "--d": "400ms" } as React.CSSProperties}>{t("summaryTree")}</p>
            <p className="anim-rise mt-1 font-serif text-3xl leading-tight text-cream sm:text-4xl" style={{ "--d": "480ms" } as React.CSSProperties}>
              <span lang="mr">{n.tree.mr}</span>
              <span className="block text-xl text-cream/75 sm:text-2xl" lang="en">{n.tree.en}</span>
            </p>
            <p className="anim-rise mt-1 italic text-cream/65" style={{ "--d": "540ms" } as React.CSSProperties}>{n.tree.botanicalName}</p>
            <a
              href="#nakshatra"
              className="anim-rise mt-8 inline-flex h-12 items-center gap-2 rounded-full border border-cream/30 px-6 font-semibold text-cream hover:bg-white/10"
              style={{ "--d": "620ms" } as React.CSSProperties}
            >
              {t("onThisPage")} <ArrowDown className="size-4" aria-hidden />
            </a>
          </div>
          <div className="relative mx-auto hidden w-full max-w-xs lg:block" aria-hidden>
            <NakshatraRing number={n.number} label={num(n.number)} className="w-full" />
          </div>
        </div>
        <Hills base="#f5f2e8" className="relative h-12 sm:h-20" />
      </header>

      <div className="container-page py-10 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[14rem_1fr] lg:gap-14">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <ChapterNav
                label={t("onThisPage")}
                items={[
                  ...chapters.map((c, i) => ({ id: c.id, title: c.title, number: num(i + 1) })),
                  { id: "sources", title: t("sectionSources") },
                ]}
              />
            </div>
          </aside>

          <div className="min-w-0 max-w-3xl space-y-20 sm:space-y-24">
            {locale === "en" && n.translation.en === "draft" ? (
              <p className="-mb-12 flex items-start gap-2 text-sm text-muted"><Info className="mt-0.5 size-4 shrink-0" aria-hidden /> {t("translationDraft")}</p>
            ) : null}

            {/* ── Chapter 1 · Meet the Nakshatra ──────────────── */}
            <Reveal as="section" id="nakshatra" aria-labelledby="nakshatra-h" className="scroll-mt-28">
              {chapterHead(0)}
              <div className="mb-6 flex items-center gap-5 rounded-[var(--radius-card)] border border-line bg-white p-5">
                <NakshatraRing number={n.number} label={num(n.number)} tone="light" className="size-20 shrink-0" />
                <p className="text-[0.97rem]">
                  {t.rich("positionText", {
                    name,
                    prevName: pick(prev.name, locale),
                    nextName: pick(next.name, locale),
                    prev: (chunks) => <Link href={`/nakshatra/${prev.slug}`} className="font-semibold text-forest underline underline-offset-4">{chunks}</Link>,
                    next: (chunks) => <Link href={`/nakshatra/${next.slug}`} className="font-semibold text-forest underline underline-offset-4">{chunks}</Link>,
                  })}
                </p>
              </div>
              <FactList facts={n.sections.nakshatra} locale={locale} />
            </Reveal>

            {/* ── Chapter 2 · Its traditional story ───────────── */}
            <Reveal as="section" id="tradition" aria-labelledby="tradition-h" className="scroll-mt-28">
              {chapterHead(1)}
              <blockquote className="mb-6 border-l-2 border-gold pl-5 font-serif text-xl leading-relaxed text-forest sm:text-2xl">
                <RichText text={pick(n.summary.tradition, locale)} />
                <span className="mt-2 block font-sans text-sm"><TagBadge tag="traditional" /></span>
              </blockquote>
              <FactList facts={n.sections.cultural} locale={locale} />
              {n.alternativeTrees || n.kshemkarTree ? (
                <dl className="mt-6 grid gap-3 rounded-2xl bg-white p-5 text-[0.97rem] sm:grid-cols-2">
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

            {/* ── Chapter 3 · The tree connection (centrepiece) ─ */}
            <Reveal as="section" id="tree" aria-labelledby="tree-h" className="scroll-mt-28">
              {chapterHead(2)}
              <p className="mb-6 text-lg text-charcoal/85">{t("connectionLead", { nakshatra: name })}</p>
              <div className="overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-[var(--shadow-soft)]">
                <TreeImage nakshatra={n} locale={locale} size="hero" className="aspect-[16/10]" />
                <div className="grid gap-6 p-6 sm:grid-cols-[1fr_1fr] sm:p-8">
                  <div>
                    <p className="font-serif text-3xl leading-tight text-forest" lang="mr">{n.tree.mr}</p>
                    <p className="text-lg text-charcoal/80" lang="en">{n.tree.en}</p>
                    <p className="mt-1 text-lg italic text-charcoal/70">{n.tree.botanicalName}</p>
                    <p className="mt-4 text-[0.97rem]"><RichText text={pick(n.summary.tree, locale)} /></p>
                  </div>
                  <dl className="grid h-fit grid-cols-[auto_1fr] gap-x-5 gap-y-2 rounded-2xl bg-cream-50 p-4 text-[0.95rem]">
                    <dt className="text-muted">{t("marathi")}</dt>
                    <dd lang="mr">{n.tree.mr}</dd>
                    <dt className="text-muted">{t("english")}</dt>
                    <dd lang="en">{n.tree.en}</dd>
                    {n.tree.sanskrit ? (
                      <>
                        <dt className="text-muted">{t("sanskrit")}</dt>
                        <dd lang="sa">{n.tree.sanskrit}</dd>
                      </>
                    ) : null}
                    <dt className="text-muted">{t("botanicalName")}</dt>
                    <dd className="italic">{n.tree.botanicalName}</dd>
                    <dt className="text-muted">{t("family")}</dt>
                    <dd>{n.tree.family}</dd>
                    <dt className="text-muted">{t("type")}</dt>
                    <dd>{n.tree.type.map((x) => pick(x, locale)).join(", ")}</dd>
                  </dl>
                </div>
                {n.tree.botanicalNote ? (
                  <p className="border-t border-line px-6 py-4 text-sm text-muted sm:px-8"><RichText text={pick(n.tree.botanicalNote, locale)} /></p>
                ) : null}
              </div>
              {n.sourceVerification === "conflicting" ? (
                <Callout tone="gold" icon={<ShieldAlert />} title={t("conflictTitle")} className="mt-6">
                  <p>{t("conflictText")}</p>
                  <p className="mt-2 text-[0.95rem]">{pick(n.sourceComparison, locale)}</p>
                </Callout>
              ) : (
                <p className="mt-5 text-sm text-muted"><span className="font-semibold text-forest">{t("sourceComparison")}:</span> {pick(n.sourceComparison, locale)}</p>
              )}
              <p className="mt-3 flex items-start gap-2 text-sm text-muted"><Info className="mt-0.5 size-4 shrink-0" aria-hidden /> {t("connectionHonest")}</p>
              <h3 className="mb-4 mt-8 text-2xl">{t("lookFor")}</h3>
              <FactList facts={n.sections.identity} locale={locale} />
            </Reveal>

            {/* ── Chapter 4 · Discover the tree ───────────────── */}
            <Reveal as="section" id="discover-tree" aria-labelledby="discover-tree-h" className="scroll-mt-28">
              {chapterHead(3)}
              {n.safety ? (
                <Callout tone="danger" icon={<ShieldAlert />} title={t("safety")} className="mb-6">
                  {pick(n.safety, locale)}
                </Callout>
              ) : null}
              <h3 className="mb-4 text-2xl">{t("sectionBotanical")}</h3>
              <FactList facts={n.sections.botanical} locale={locale} />
              <h3 className="mb-4 mt-8 text-2xl">{t("sectionUses")}</h3>
              <FactList facts={n.sections.uses} locale={locale} />
              <p className="mt-4 text-sm text-muted">{t("notMedical")}</p>
            </Reveal>

            {/* ── Chapter 5 · A deeper connection with nature ─── */}
            <Reveal as="section" id="nature" aria-labelledby="nature-h" className="scroll-mt-28">
              {chapterHead(4)}
              <div className="mb-6 rounded-[1.75rem] bg-gradient-to-br from-sage-100 to-cream-50 p-6 sm:p-8">
                <p className="font-serif text-xl leading-relaxed text-forest sm:text-2xl"><RichText text={pick(n.summary.ecology, locale)} /></p>
              </div>
              <h3 className="mb-4 text-2xl">{t("sectionEcology")}</h3>
              <FactList facts={n.sections.ecology} locale={locale} />
              <p className="mt-6 text-[0.97rem] text-charcoal/85">{t("natureLead")}</p>
              <h3 className="mb-4 mt-8 text-2xl">{t("growTitle")}</h3>
              <FactList facts={n.sections.cultivation} locale={locale} />

              <div className="mt-10 flex flex-col gap-5 rounded-[1.75rem] border border-line bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div>
                  <p className="flex items-center gap-2 font-serif text-2xl text-forest"><Sprout className="size-5 text-gold-700" aria-hidden /> {t("kitTitle")}</p>
                  <p className="mt-1 text-muted">{t("ctaText")}</p>
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  <OrderTreeButton slug={n.slug} label={t("ctaButton")} />
                  <Link href="/family-order" className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-forest underline underline-offset-4">
                    <Users className="size-4" aria-hidden /> {t("ctaFamily")}
                  </Link>
                </div>
              </div>
            </Reveal>

            {/* ── Sources ─────────────────────────────────────── */}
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

        {/* ── Continue exploring ─────────────────────────────── */}
        <section aria-labelledby="continue-h" className="mt-20">
          <h2 id="continue-h" className="mb-6 text-3xl">{t("continueTitle")}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { item: prev, label: t("prev"), icon: ArrowLeft },
              { item: next, label: t("next"), icon: ArrowRight },
            ].map(({ item, label, icon: Icon }) => (
              <Link key={label} href={`/nakshatra/${item.slug}`} className="card-lift group flex flex-col rounded-[var(--radius-card)] border border-line bg-white p-5">
                <span className="flex items-center gap-1.5 text-sm text-muted"><Icon className="size-4" aria-hidden /> {label} · {num(item.number)}</span>
                <span className="mt-2 font-serif text-2xl text-forest">{pick(item.name, locale)}</span>
                <span className="text-[0.95rem] text-charcoal/75">{shortTree(item, locale)}</span>
              </Link>
            ))}
            <Link href="/nakshatra" className="card-lift flex flex-col rounded-[var(--radius-card)] border border-line bg-white p-5">
              <TreePine className="size-5 text-gold-700" aria-hidden />
              <span className="mt-2 font-serif text-2xl text-forest">{t("allNakshatras")}</span>
              <span className="text-[0.95rem] text-charcoal/75">{t("allNakshatrasText")}</span>
            </Link>
            <Link href="/discover" className="card-lift bg-night relative flex flex-col overflow-hidden rounded-[var(--radius-card)] p-5 text-cream">
              <MoonStar className="relative size-5 text-gold" aria-hidden />
              <span className="relative mt-2 font-serif text-2xl text-cream">{t("findYours")}</span>
              <span className="relative text-[0.95rem] text-cream/75">{t("findYoursText")}</span>
            </Link>
          </div>
        </section>
      </div>
    </article>
  );
}
