"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";

export interface BrowserEntry {
  slug: string;
  number: number;
  alphaKey: string;
  searchText: string;
  node: React.ReactNode;
}

/** Sorting and filtering over server-rendered cards. */
export function NakshatraBrowser({ entries, compact }: { entries: BrowserEntry[]; compact?: boolean }) {
  const t = useTranslations("nakshatra");
  const [order, setOrder] = React.useState<"sequence" | "alpha">("sequence");
  const [query, setQuery] = React.useState("");

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? entries.filter((e) => e.searchText.includes(q)) : entries;
    return [...list].sort((a, b) => (order === "sequence" ? a.number - b.number : a.alphaKey.localeCompare(b.alphaKey)));
  }, [entries, order, query]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Sort" className="inline-flex self-start rounded-full bg-forest/5 p-1">
          {(["sequence", "alpha"] as const).map((o) => (
            <button
              key={o}
              type="button"
              aria-pressed={order === o}
              onClick={() => setOrder(o)}
              className={cn(
                "min-h-10 rounded-full px-4 text-sm font-semibold",
                order === o ? "bg-forest text-cream" : "text-forest hover:bg-forest/10",
              )}
            >
              {o === "sequence" ? t("sortOrder") : t("sortAlpha")}
            </button>
          ))}
        </div>
        <label className="relative block sm:w-80">
          <span className="sr-only">{t("search")}</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search")}
            className="h-11 w-full rounded-full border border-line bg-white pl-10 pr-4 text-[0.97rem] focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
          />
        </label>
      </div>
      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">{t("noResults", { query })}</p>
      ) : (
        <ul className={cn("grid gap-4 sm:gap-5", compact ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3")}>
          {visible.map((e, i) => (
            <Reveal as="li" key={e.slug} delay={(i % 3) * 90}>
              {e.node}
            </Reveal>
          ))}
        </ul>
      )}
    </div>
  );
}
