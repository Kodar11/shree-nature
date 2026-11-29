import type { Metadata } from "next";
import { siteConfig } from "./config";

export function localizedPath(locale: string, path: string): string {
  const clean = path === "/" ? "" : path;
  return locale === "mr" ? `/mr${clean}` || "/mr" : clean || "/";
}

export function absoluteUrl(path: string): string {
  return `${siteConfig.url}${path === "/" ? "" : path}` || siteConfig.url;
}

/**
 * Consistent per-page metadata: unique title/description, canonical URL,
 * hreflang alternates (en, mr, x-default) and Open Graph / Twitter tags.
 */
export function pageMetadata(params: {
  locale: string;
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: "website" | "article";
  noIndex?: boolean;
  /** Set false when a page has no Marathi version. */
  hasMarathi?: boolean;
  /** Skip the "· Shree Nature" title template (home page). */
  absoluteTitle?: boolean;
}): Metadata {
  const canonical = absoluteUrl(localizedPath(params.locale, params.path));
  const languages: Record<string, string> = { en: absoluteUrl(localizedPath("en", params.path)) };
  if (params.hasMarathi !== false) languages.mr = absoluteUrl(localizedPath("mr", params.path));
  languages["x-default"] = languages.en;
  const image = params.image ?? "/brand/logo-512.png";

  return {
    title: params.absoluteTitle ? { absolute: params.title } : params.title,
    description: params.description,
    alternates: { canonical, languages },
    openGraph: {
      title: params.title,
      description: params.description,
      url: canonical,
      siteName: siteConfig.name,
      locale: params.locale === "mr" ? "mr_IN" : "en_IN",
      type: params.type ?? "website",
      images: [{ url: image }],
    },
    twitter: { card: "summary_large_image", title: params.title, description: params.description, images: [image] },
    robots: params.noIndex || !siteConfig.allowIndexing ? { index: false, follow: !params.noIndex } : undefined,
  };
}

export function jsonLd(data: Record<string, unknown>) {
  // Escape "<" so content can never break out of the script element.
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
