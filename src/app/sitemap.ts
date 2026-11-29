import type { MetadataRoute } from "next";
import { nakshatras } from "@/data/nakshatras";
import { articles } from "@/content/journal";
import { policies } from "@/content/policies";
import { absoluteUrl, localizedPath } from "@/lib/seo";

/** Public, indexable pages only — no cart, checkout, order, admin or API URLs. */
export default function sitemap(): MetadataRoute.Sitemap {
  const entry = (path: string, opts: { hasMarathi?: boolean; priority?: number; lastModified?: string } = {}) => {
    const languages: Record<string, string> = { en: absoluteUrl(localizedPath("en", path)) };
    if (opts.hasMarathi !== false) languages.mr = absoluteUrl(localizedPath("mr", path));
    const base = { lastModified: opts.lastModified, priority: opts.priority, alternates: { languages } };
    const out: MetadataRoute.Sitemap = [{ url: languages.en, ...base }];
    if (languages.mr) out.push({ url: languages.mr, ...base });
    return out;
  };

  return [
    ...entry("/", { priority: 1 }),
    ...entry("/discover", { priority: 0.9 }),
    ...entry("/nakshatra", { priority: 0.9 }),
    ...nakshatras.flatMap((n) => entry(`/nakshatra/${n.slug}`, { priority: 0.8 })),
    ...entry("/products/complete-nakshatra-tree-kit", { priority: 0.8 }),
    ...entry("/family-order", { priority: 0.6 }),
    ...entry("/journal", { priority: 0.7 }),
    ...articles.flatMap((a) => entry(`/journal/${a.slug}`, { hasMarathi: a.locales.includes("mr"), lastModified: a.updated ?? a.published, priority: 0.6 })),
    ...entry("/about", { priority: 0.5 }),
    ...entry("/contact", { priority: 0.4 }),
    ...entry("/faq", { priority: 0.5 }),
    ...policies.flatMap((p) => entry(`/policies/${p.slug}`, { priority: 0.3 })),
  ];
}
