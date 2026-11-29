import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type AppLocale = "en" | "mr";

/** Pick the right language from a {en, mr} object. */
export function pick<T>(value: { en: T; mr: T }, locale: string): T {
  return locale === "mr" ? value.mr : value.en;
}

/** Convert an ASCII number to Devanagari digits for Marathi display. */
export function localDigits(value: number | string, locale: string): string {
  const s = String(value);
  if (locale !== "mr") return s;
  return s.replace(/\d/g, (d) => "०१२३४५६७८९"[Number(d)]);
}
