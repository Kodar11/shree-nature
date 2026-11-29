"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "up" | "fade" | "scale" | "left" | "right";

/**
 * Reveals its content once it scrolls into view. Pure CSS transitions driven
 * by one IntersectionObserver per element; no animation library. Content is
 * visible without JavaScript, and motion is removed for prefers-reduced-motion.
 */
export function Reveal({
  children,
  as: Tag = "div",
  variant = "up",
  delay = 0,
  className,
  once = true,
  threshold = 0,
  ...rest
}: {
  children: React.ReactNode;
  as?: "div" | "section" | "li" | "article" | "span" | "figure" | "header" | "ul" | "ol";
  variant?: Variant;
  delay?: number;
  className?: string;
  once?: boolean;
  threshold?: number;
} & Omit<React.HTMLAttributes<HTMLElement>, "children">) {
  const ref = React.useRef<HTMLElement>(null);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- no observer available; show immediately
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) io.disconnect();
        } else if (!once) setVisible(false);
      },
      // threshold 0 + negative bottom margin: reveal once the top edge is ~8% into
      // the viewport. (A ratio threshold could never be met by very tall blocks.)
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once, threshold]);

  return React.createElement(
    Tag,
    {
      ref,
      className: cn("reveal", className),
      "data-variant": variant,
      "data-visible": visible ? "true" : "false",
      style: { "--reveal-delay": `${delay}ms`, ...(rest.style ?? {}) } as React.CSSProperties,
      ...rest,
    },
    children,
  );
}
