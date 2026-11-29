import { getTranslations } from "next-intl/server";
import { BadgeCheck, CircleHelp, ScrollText, Search, TriangleAlert } from "lucide-react";
import { RichText } from "@/components/rich-text";
import { pick } from "@/lib/utils";
import type { Fact, FactTag } from "@/data/nakshatras";

const TAG_STYLE: Record<FactTag, { icon: typeof BadgeCheck; className: string; key: string }> = {
  verified: { icon: BadgeCheck, className: "bg-sage-100 text-forest", key: "tagVerified" },
  traditional: { icon: ScrollText, className: "bg-gold-100 text-gold-700", key: "tagTraditional" },
  researching: { icon: Search, className: "bg-cream-200 text-muted", key: "tagResearching" },
  conflict: { icon: TriangleAlert, className: "bg-danger-50 text-danger", key: "tagConflict" },
  unavailable: { icon: CircleHelp, className: "bg-cream-200 text-muted", key: "tagUnavailable" },
};

export async function TagBadge({ tag }: { tag: FactTag }) {
  const t = await getTranslations("nakshatra");
  const style = TAG_STYLE[tag];
  return (
    <span className={`ml-1.5 inline-flex translate-y-[-1px] items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 align-middle text-[0.72rem] font-semibold ${style.className}`}>
      <style.icon className="size-3" aria-hidden />
      {t(style.key as "tagVerified")}
    </span>
  );
}

export async function FactList({ facts, locale }: { facts: Fact[]; locale: string }) {
  return (
    <ul className="space-y-3">
      {facts.map((f, i) => (
        <li key={i} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:size-1.5 before:rounded-full before:bg-gold">
          <RichText text={pick(f, locale)} />
          {f.tag ? <TagBadge tag={f.tag} /> : null}
        </li>
      ))}
    </ul>
  );
}
