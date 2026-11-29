import { nakshatras } from "@/data/nakshatras";
import { pick } from "@/lib/utils";
import { NakshatraCard } from "./nakshatra-card";
import type { BrowserEntry } from "./nakshatra-browser";

/** Build server-rendered card entries for <NakshatraBrowser>. */
export function buildBrowserEntries(locale: string, showIntro: boolean): BrowserEntry[] {
  return nakshatras.map((n) => ({
    slug: n.slug,
    number: n.number,
    alphaKey: pick(n.name, locale),
    searchText: [n.name.en, n.name.mr, n.tree.en, n.tree.mr, n.tree.botanicalName, n.slug].join(" ").toLowerCase(),
    node: <NakshatraCard nakshatra={n} locale={locale} showIntro={showIntro} />,
  }));
}
