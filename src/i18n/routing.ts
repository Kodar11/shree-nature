import { defineRouting } from "next-intl/routing";

export const locales = ["en", "mr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const routing = defineRouting({
  locales,
  defaultLocale,
  // English lives at the root (/), Marathi under /mr.
  localePrefix: "as-needed",
  // Do not silently switch language from the Accept-Language header; the
  // visitor chooses it explicitly with the language selector.
  localeDetection: false,
});

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}
