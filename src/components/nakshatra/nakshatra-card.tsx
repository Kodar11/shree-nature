import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/primitives";
import { RichText } from "@/components/rich-text";
import { TreeImage } from "./tree-image";
import { localDigits, pick } from "@/lib/utils";
import type { Nakshatra } from "@/data/nakshatras";

export async function NakshatraCard({ nakshatra, locale, showIntro = true }: { nakshatra: Nakshatra; locale: string; showIntro?: boolean }) {
  const t = await getTranslations("nakshatra");
  const other = locale === "mr" ? nakshatra.name.en : nakshatra.name.mr;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)] transition-shadow hover:shadow-lg">
      <div className="relative">
        <TreeImage nakshatra={nakshatra} locale={locale} className={showIntro ? "aspect-[4/3]" : "aspect-[16/9]"} />
        {nakshatra.sourceVerification === "conflicting" ? (
          <Badge tone="gold" className="absolute right-3 top-3">{t("conflict")}</Badge>
        ) : null}
      </div>
      <div className={showIntro ? "flex flex-1 flex-col p-5" : "flex flex-1 flex-col p-4"}>
        <div className="mb-2 flex items-center gap-2 text-sm text-muted">
          <span className="font-semibold text-gold-700">{t("number", { number: localDigits(nakshatra.number, locale) })}</span>
          <span aria-hidden>·</span>
          <span lang={locale === "mr" ? "en" : "mr"}>{other}</span>
        </div>
        <h3 className={showIntro ? "text-2xl" : "text-xl"}>
          <Link href={`/nakshatra/${nakshatra.slug}`} className="after:absolute after:inset-0 focus:outline-none">
            {pick(nakshatra.name, locale)}
          </Link>
        </h3>
        <p className="mt-1 font-semibold text-forest-600">
          {pick(nakshatra.tree, locale)}
          {locale === "mr" ? <span className="font-normal text-muted"> · {nakshatra.tree.en}</span> : <span className="font-normal text-muted" lang="mr"> · {nakshatra.tree.mr}</span>}
        </p>
        <p className="text-sm italic text-muted">{nakshatra.tree.botanicalName}</p>
        {showIntro ? (
          <p className="mt-3 line-clamp-3 text-[0.95rem] text-charcoal/90">
            <RichText text={pick(nakshatra.summary.tree, locale)} />
          </p>
        ) : null}
        <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-forest group-hover:underline">
          {t("explore")} <ArrowRight className="size-4" aria-hidden />
        </span>
      </div>
    </article>
  );
}
