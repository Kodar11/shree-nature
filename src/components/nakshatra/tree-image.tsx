import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import { ConstellationArc, GrowingTree, Hills, StarField } from "@/components/art/illustrations";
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
      className={cn("bg-night relative overflow-hidden text-cream", className)}
      role="img"
      aria-label={`${t("photoPlaceholder")}: ${treeName}`}
    >
      <StarField count={28} seed={nakshatra.number * 7} />
      <div className="absolute inset-x-0 top-[8%] flex justify-center opacity-50" aria-hidden>
        <ConstellationArc className="w-1/2" glow={false} />
      </div>
      <div className="absolute inset-x-0 bottom-[6%] flex justify-center" aria-hidden>
        <GrowingTree className={size === "hero" ? "w-1/2" : "w-[46%]"} glow />
      </div>
      <Hills base="#2a5f47" className="absolute inset-x-0 bottom-0 h-[22%]" />
      <span className="absolute left-3 top-3 rounded-full bg-cream/90 px-2.5 py-0.5 text-xs font-semibold text-forest">
        {t("photoPlaceholder")}
      </span>
      {size === "hero" ? (
        <span className="absolute bottom-3 left-3 right-3 text-center text-sm text-cream/85">{t("photoPlaceholderNote")}</span>
      ) : null}
    </div>
  );
}
