"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Sticky table of contents for a Nakshatra story. Highlights the chapter in
 * view (IntersectionObserver). Works as plain anchor links without JS.
 */
export function ChapterNav({ label, items }: { label: string; items: { id: string; title: string; number?: string }[] }) {
  const [active, setActive] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-25% 0px -60% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label={label}>
      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.16em] text-gold-700">{label}</p>
      <ol className="relative space-y-0.5 border-l border-line text-sm">
        {items.map((s) => {
          const on = active === s.id;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={on ? "location" : undefined}
                className={cn(
                  "-ml-px flex gap-2 border-l-2 py-2 pl-3 pr-2 transition-colors",
                  on ? "border-gold font-semibold text-forest" : "border-transparent text-muted hover:text-forest",
                )}
              >
                {s.number ? <span className="w-4 shrink-0 text-gold-700">{s.number}</span> : <span className="w-4 shrink-0" />}
                {s.title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
