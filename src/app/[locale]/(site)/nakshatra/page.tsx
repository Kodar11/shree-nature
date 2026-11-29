import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { MoonStar } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/primitives";
import { NakshatraBrowser } from "@/components/nakshatra/nakshatra-browser";
import { buildBrowserEntries } from "@/components/nakshatra/browser-entries";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("nakshatra");
  return pageMetadata({ locale, path: "/nakshatra", title: t("indexTitle"), description: t("indexDescription") });
}

export default async function NakshatraIndexPage() {
  const locale = await rootLocale();
  const t = await getTranslations("nakshatra");
  const tc = await getTranslations("calculator");
  return (
    <div className="container-page py-12 sm:py-16">
      <SectionHeading as="h1" title={t("indexTitle")} intro={t("indexIntro")} />
      <div className="-mt-4 mb-10 flex flex-wrap items-center gap-3 text-muted">
        <Link href="/discover" className={buttonVariants({ variant: "secondary", size: "sm" })}>
          <MoonStar aria-hidden /> {tc("submit")}
        </Link>
      </div>
      <NakshatraBrowser entries={buildBrowserEntries(locale, true)} />
    </div>
  );
}
