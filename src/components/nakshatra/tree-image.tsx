import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import type { Nakshatra } from "@/data/nakshatras";

/**
 * Shows the verified tree photograph when one exists. Otherwise renders an
 * illustrated placeholder that is explicitly labelled as a placeholder —
 * we never show a stock image that could mis-identify the tree.
 */
export async function TreeImage({
  nakshatra,
  locale,
  className,
  size = "card",
  priority,
}: {
  nakshatra: Pick<Nakshatra, "image" | "number" | "tree" | "name">;
  locale: string;
  className?: string;
  size?: "card" | "hero";
  priority?: boolean;
}) {
  const t = await getTranslations("common");
  if (nakshatra.image) {
    return (
      <figure className={cn("relative overflow-hidden", className)}>
        <Image
          src={nakshatra.image.src}
          alt={locale === "mr" ? nakshatra.image.alt.mr : nakshatra.image.alt.en}
          fill
          priority={priority}
          sizes={size === "hero" ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"}
          className="object-cover"
        />
        <figcaption className="absolute bottom-2 right-2 rounded bg-black/50 px-2 py-0.5 text-[0.7rem] text-white">
          {nakshatra.image.credit}
        </figcaption>
      </figure>
    );
  }
  const treeName = locale === "mr" ? nakshatra.tree.mr : nakshatra.tree.en;
  return (
    <div
      className={cn("relative overflow-hidden bg-forest text-cream", className)}
      role="img"
      aria-label={`${t("photoPlaceholder")}: ${treeName}`}
    >
      <div className="star-field absolute inset-0 opacity-70" aria-hidden />
      <svg viewBox="0 0 200 140" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <path d="M0 118 Q50 92 100 108 T200 100 V140 H0Z" fill="#1f4d39" />
        <path d="M0 128 Q60 112 120 124 T200 120 V140 H0Z" fill="#2a5f47" />
        <g transform="translate(100 112)">
          <rect x="-3" y="-34" width="6" height="34" rx="2" fill="#3b2f20" />
          <circle cx="0" cy="-48" r="22" fill="#5f8f4e" />
          <circle cx="-16" cy="-40" r="14" fill="#6fa25a" />
          <circle cx="16" cy="-40" r="14" fill="#6fa25a" />
          <circle cx="0" cy="-60" r="13" fill="#7fb466" />
        </g>
        <g fill="#B9A16B" opacity="0.9">
          <circle cx="40" cy="26" r="1.6" />
          <circle cx="62" cy="16" r="1.2" />
          <circle cx="150" cy="22" r="1.6" />
          <circle cx="170" cy="40" r="1.1" />
        </g>
      </svg>
      <span className="absolute left-3 top-3 rounded-full bg-cream/90 px-2.5 py-0.5 text-xs font-semibold text-forest">
        {t("photoPlaceholder")}
      </span>
      {size === "hero" ? (
        <span className="absolute bottom-3 left-3 right-3 text-center text-sm text-cream/85">{t("photoPlaceholderNote")}</span>
      ) : null}
    </div>
  );
}
