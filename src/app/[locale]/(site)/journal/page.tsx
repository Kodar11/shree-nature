import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { ArrowRight, BookOpen } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { articles } from "@/content/journal";
import { SectionHeading } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("journal");
  return pageMetadata({ locale, path: "/journal", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function JournalIndex() {
  const locale = await rootLocale();
  const t = await getTranslations("journal");
  const list = [...articles].sort((a, b) => b.published.localeCompare(a.published));
  return (
    <div className="container-page py-12 sm:py-16">
      <SectionHeading as="h1" title={t("title")} intro={t("intro")} />
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {list.map((a) => {
          const title = locale === "mr" && a.title.mr ? a.title.mr : a.title.en;
          const desc = locale === "mr" && a.description.mr ? a.description.mr : a.description.en;
          return (
            <li key={a.slug}>
              <article className="group relative flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
                <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-forest text-gold"><BookOpen className="size-5" aria-hidden /></div>
                <p className="text-sm font-semibold text-gold-700">{t(`categories.${a.category}`)}</p>
                <h2 className="mt-1 text-2xl">
                  <Link href={`/journal/${a.slug}`} className="after:absolute after:inset-0">{title}</Link>
                </h2>
                <p className="mt-2 text-muted">{desc}</p>
                <p className="mt-auto flex items-center justify-between pt-5 text-sm text-muted">
                  <span>{t("minutes", { count: a.readingMinutes })}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-forest group-hover:underline">{t("readMore")} <ArrowRight className="size-4" aria-hidden /></span>
                </p>
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
