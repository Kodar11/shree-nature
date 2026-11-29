import { nakshatraSchema, type Nakshatra } from "./schema";

import n01 from "./01-ashwini.json";
import n02 from "./02-bharani.json";
import n03 from "./03-krittika.json";
import n04 from "./04-rohini.json";
import n05 from "./05-mrigashirsha.json";
import n06 from "./06-ardra.json";
import n07 from "./07-punarvasu.json";
import n08 from "./08-pushya.json";
import n09 from "./09-ashlesha.json";
import n10 from "./10-magha.json";
import n11 from "./11-purva-phalguni.json";
import n12 from "./12-uttara-phalguni.json";
import n13 from "./13-hasta.json";
import n14 from "./14-chitra.json";
import n15 from "./15-swati.json";
import n16 from "./16-vishakha.json";
import n17 from "./17-anuradha.json";
import n18 from "./18-jyeshtha.json";
import n19 from "./19-mula.json";
import n20 from "./20-purva-ashadha.json";
import n21 from "./21-uttara-ashadha.json";
import n22 from "./22-shravana.json";
import n23 from "./23-dhanishta.json";
import n24 from "./24-shatabhisha.json";
import n25 from "./25-purva-bhadrapada.json";
import n26 from "./26-uttara-bhadrapada.json";
import n27 from "./27-revati.json";

export type { Nakshatra, Localized, Fact, FactTag } from "./schema";

const raw = [
  n01, n02, n03, n04, n05, n06, n07, n08, n09, n10, n11, n12, n13, n14,
  n15, n16, n17, n18, n19, n20, n21, n22, n23, n24, n25, n26, n27,
];

/** All 27 Nakshatras in traditional order (Ashwini → Revati). Validated at import. */
export const nakshatras: readonly Nakshatra[] = raw
  .map((entry) => nakshatraSchema.parse(entry))
  .sort((a, b) => a.number - b.number);

const bySlug = new Map(nakshatras.map((n) => [n.slug, n]));

export function getNakshatra(slug: string): Nakshatra | undefined {
  return bySlug.get(slug);
}

/** 1-based index (1 = Ashwini). */
export function getNakshatraByNumber(number: number): Nakshatra | undefined {
  return nakshatras[number - 1];
}

export const nakshatraSlugs = nakshatras.map((n) => n.slug);

/** Lightweight shape for client components (avoids shipping full articles). */
export interface NakshatraSummary {
  slug: string;
  number: number;
  name: { mr: string; en: string };
  tree: { mr: string; en: string; botanicalName: string };
  sourceVerification: Nakshatra["sourceVerification"];
}

export function toSummary(n: Nakshatra): NakshatraSummary {
  return {
    slug: n.slug,
    number: n.number,
    name: n.name,
    tree: { mr: n.tree.mr, en: n.tree.en, botanicalName: n.tree.botanicalName },
    sourceVerification: n.sourceVerification,
  };
}

export const nakshatraSummaries: readonly NakshatraSummary[] = nakshatras.map(toSummary);
