import type { Metadata } from "next";
import type { ComponentType } from "react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { Info } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { articles, getArticle } from "@/content/journal";
import { getNakshatra } from "@/data/nakshatras";
import { Callout } from "@/components/ui/primitives";
import { PageHero } from "@/components/layout/page-hero";
import { absoluteUrl, jsonLd, localizedPath, pageMetadata } from "@/lib/seo";
import { pick } from "@/lib/utils";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/journal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = await rootLocale();
  const a = getArticle(slug);
  if (!a) return {};
  const useMr = locale === "mr" && a.locales.includes("mr");
  return pageMetadata({
    locale: useMr ? "mr" : "en",
    path: `/journal/${slug}`,
    title: useMr && a.title.mr ? a.title.mr : a.title.en,
    description: useMr && a.description.mr ? a.description.mr : a.description.en,
    type: "article",
    hasMarathi: a.locales.includes("mr"),
  });
}

export default async function ArticlePage({ params }: PageProps<"/[locale]/journal/[slug]">) {
  const { slug } = await params;
  const locale = await rootLocale();
  const a = getArticle(slug);
  if (!a) notFound();
  const t = await getTranslations("journal");
  const tc = await getTranslations("common");

  const bodyLocale = locale === "mr" && a.locales.includes("mr") ? "mr" : "en";
  const { default: Body } = (await import(`@/content/journal/${bodyLocale}/${slug}.mdx`)) as { default: ComponentType };
  const title = bodyLocale === "mr" && a.title.mr ? a.title.mr : a.title.en;
  const description = bodyLocale === "mr" && a.description.mr ? a.description.mr : a.description.en;
  const url = absoluteUrl(localizedPath(bodyLocale, `/journal/${slug}`));

  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: title,
        description,
        datePublished: a.published,
        dateModified: a.updated ?? a.published,
        inLanguage: bodyLocale === "mr" ? "mr-IN" : "en-IN",
        author: { "@type": "Organization", name: a.author },
        publisher: { "@id": `${absoluteUrl("/")}/#organization` },
        mainEntityOfPage: url,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: tc("home"), item: absoluteUrl(localizedPath(locale, "/")) },
          { "@type": "ListItem", position: 2, name: t("title"), item: absoluteUrl(localizedPath(locale, "/journal")) },
          { "@type": "ListItem", position: 3, name: title, item: url },
        ],
      },
    ],
  };

  const dateFmt = new Intl.DateTimeFormat(bodyLocale === "mr" ? "mr-IN" : "en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" });

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />
      <PageHero
        eyebrow={
          <>
            <Link href="/journal" className="hover:underline">{t("title")}</Link> · {t(`categories.${a.category}`)}
          </>
        }
        title={<span lang={bodyLocale}>{title}</span>}
        intro={<span lang={bodyLocale}>{description}</span>}
      >
        <p className="text-sm text-cream/70">
          {a.author} · <time dateTime={a.published}>{dateFmt.format(new Date(`${a.published}T00:00:00+05:30`))}</time> · {t("minutes", { count: a.readingMinutes })}
          {a.reviewer ? ` · ${t("reviewer", { name: a.reviewer })}` : ""}
        </p>
      </PageHero>
      <div className="container-page py-12 sm:py-16">
      <div className="prose-sn mx-auto">
        {locale === "mr" && bodyLocale === "en" ? <Callout className="mt-6" icon={<Info />}>{t("onlyEnglish")}</Callout> : null}
        {a.status === "review-pending" ? <Callout tone="gold" className="mt-6" icon={<Info />}>{t("draftNotice")}</Callout> : null}

        <div className="mt-8" lang={bodyLocale}>
          <Body />
        </div>

        {a.references.length ? (
          <section className="mt-12 border-t border-line pt-6">
            <h2>{t("references")}</h2>
            <ol>
              {a.references.map((r) => (
                <li key={r.title}>
                  {r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a> : r.title}
                  {r.detail ? <span className="text-muted"> — {r.detail}</span> : null}
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {a.relatedNakshatras.length ? (
          <section className="mt-8">
            <h2>{t("relatedTrees")}</h2>
            <ul className="!list-none !pl-0 flex flex-wrap gap-2">
              {a.relatedNakshatras.map((s) => {
                const n = getNakshatra(s);
                if (!n) return null;
                return (
                  <li key={s} className="!m-0">
                    <Link href={`/nakshatra/${s}`} className="inline-block rounded-full border border-line bg-white px-4 py-2 !no-underline hover:border-forest/40">
                      {pick(n.name, locale)} · {pick(n.tree, locale).split(" / ")[0]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {a.relatedArticles.length ? (
          <section className="mt-8">
            <h2>{t("relatedArticles")}</h2>
            <ul>
              {a.relatedArticles.map((s) => {
                const r = getArticle(s);
                if (!r) return null;
                return <li key={s}><Link href={`/journal/${s}`}>{locale === "mr" && r.title.mr ? r.title.mr : r.title.en}</Link></li>;
              })}
            </ul>
          </section>
        ) : null}
      </div>
      </div>
    </article>
  );
}
