import * as React from "react";
import { ConstellationArc, Hills, StarField } from "@/components/art/illustrations";
import { cn } from "@/lib/utils";

/**
 * Shared page opening, in the language of the home hero: night sky,
 * constellation, layered hills. Slides under the floating header.
 * `tone="dawn"` is a lighter variant for transactional pages (cart, checkout).
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
  art,
  tone = "night",
  align = "left",
  compact = false,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  intro?: React.ReactNode;
  children?: React.ReactNode;
  art?: React.ReactNode;
  tone?: "night" | "dawn";
  align?: "left" | "center";
  compact?: boolean;
}) {
  const night = tone === "night";
  return (
    <section
      className={cn(
        "relative -mt-[4.5rem] overflow-hidden pt-[4.5rem] sm:-mt-[4.75rem] sm:pt-[4.75rem]",
        night ? "bg-night text-cream" : "bg-dawn text-charcoal",
      )}
    >
      {night ? <StarField count={55} seed={String(title).length + 3} /> : null}
      <div
        className={cn(
          "container-page relative grid items-center gap-8",
          compact ? "pb-10 pt-10 sm:pt-12" : "pb-14 pt-12 sm:pb-20 sm:pt-16",
          art ? "lg:grid-cols-[1.2fr_0.8fr]" : "",
          align === "center" && !art && "text-center",
        )}
      >
        <div className={cn(align === "center" && !art && "mx-auto max-w-3xl")}>
          {eyebrow ? (
            <p className={cn("anim-rise mb-4 text-sm font-semibold uppercase tracking-[0.16em]", night ? "text-gold" : "text-gold-700")}>{eyebrow}</p>
          ) : null}
          <h1
            className={cn("anim-rise text-balance text-4xl leading-tight sm:text-5xl lg:text-6xl", night ? "text-cream" : "text-forest")}
            style={{ "--d": "100ms" } as React.CSSProperties}
          >
            {title}
          </h1>
          {intro ? (
            <p
              className={cn("anim-rise mt-5 max-w-2xl text-lg sm:text-xl", night ? "text-cream/80" : "text-muted", align === "center" && !art && "mx-auto")}
              style={{ "--d": "200ms" } as React.CSSProperties}
            >
              {intro}
            </p>
          ) : null}
          {children ? (
            <div className="anim-rise mt-8" style={{ "--d": "300ms" } as React.CSSProperties}>
              {children}
            </div>
          ) : null}
        </div>
        {art ? (
          <div className="relative mx-auto w-full max-w-sm" aria-hidden>
            {art}
          </div>
        ) : night ? (
          <ConstellationArc className="anim-float pointer-events-none absolute right-6 top-10 hidden w-52 opacity-60 lg:block" glow={false} />
        ) : null}
      </div>
      {night ? <Hills base="#f5f2e8" className="relative -mb-px h-10 sm:h-16" /> : null}
    </section>
  );
}
