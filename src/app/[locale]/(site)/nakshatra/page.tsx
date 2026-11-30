import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { MoonStar } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { PageHero } from "@/components/layout/page-hero";
import { NakshatraBrowser } from "@/components/nakshatra/nakshatra-browser";
import { buildBrowserEntries } from "@/components/nakshatra/browser-entries";
import { nakshatras } from "@/data/nakshatras";
import { absoluteUrl, jsonLd, localizedPath, pageMetadata } from "@/lib/seo";
import { pick } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("nakshatra");
  return pageMetadata({ locale, path: "/nakshatra", title: t("indexTitle"), description: t("indexDescription") });
}

export default async function NakshatraIndexPage() {
  const locale = await rootLocale();
  const t = await getTranslations("nakshatra");
  const th = await getTranslations("pageHero");
  const ts = await getTranslations("story");
  const structured = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t("indexTitle"),
    description: t("indexDescription"),
    url: absoluteUrl(localizedPath(locale, "/nakshatra")),
    inLanguage: locale === "mr" ? "mr-IN" : "en-IN",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: nakshatras.length,
      itemListElement: nakshatras.map((n) => ({
        "@type": "ListItem",
        position: n.number,
        name: `${pick(n.name, locale)} — ${pick(n.tree, locale)}`,
        url: absoluteUrl(localizedPath(locale, `/nakshatra/${n.slug}`)),
      })),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />
      <PageHero eyebrow={th("nakshatraEyebrow")} title={t("indexTitle")} intro={t("indexIntro")}>
        <Link href="/discover" className={buttonVariants({ variant: "gold", size: "lg" })}>
          <MoonStar aria-hidden /> {ts("heroPrimary")}
        </Link>
      </PageHero>
      <div className="container-page py-12 sm:py-16">
        <NakshatraBrowser entries={buildBrowserEntries(locale, true)} />
      </div>
    </>
  );
}
