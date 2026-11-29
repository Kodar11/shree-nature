import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]", className)} {...props} />;
}

export const badgeVariants = cva("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", {
  variants: {
    tone: {
      forest: "bg-forest text-cream",
      sage: "bg-sage-100 text-forest",
      gold: "bg-gold-100 text-gold-700",
      danger: "bg-danger-50 text-danger",
      neutral: "bg-cream-200 text-charcoal",
      outline: "border border-line text-muted",
    },
  },
  defaultVariants: { tone: "sage" },
});

export function Badge({ className, tone, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export function Eyebrow({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-gold-700", className)} {...props} />;
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  as: As = "h2",
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  intro?: React.ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2";
}) {
  return (
    <div className={cn("mb-8 max-w-2xl sm:mb-10", align === "center" && "mx-auto text-center")}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <As className="text-3xl sm:text-4xl">{title}</As>
      {intro ? <p className="mt-4 text-lg text-muted">{intro}</p> : null}
    </div>
  );
}

export function Callout({
  tone = "sage",
  title,
  children,
  className,
  icon,
}: {
  tone?: "sage" | "gold" | "danger";
  title?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}) {
  const tones = {
    sage: "border-sage-300 bg-sage-100/60",
    gold: "border-gold/40 bg-gold-100/70",
    danger: "border-danger/30 bg-danger-50",
  };
  return (
    <div role={tone === "danger" ? "note" : undefined} className={cn("flex gap-3 rounded-2xl border p-4 text-[0.97rem]", tones[tone], className)}>
      {icon ? <div className="mt-0.5 shrink-0 text-forest [&_svg]:size-5">{icon}</div> : null}
      <div>
        {title ? <p className="mb-1 font-semibold text-forest">{title}</p> : null}
        <div className="text-charcoal">{children}</div>
      </div>
    </div>
  );
}
