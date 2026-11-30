import { nakshatras } from "@/data/nakshatras";
import type { CalcNakshatra } from "./types";

/** Server-side: build the small dataset the calculator UI needs. */
export function getCalcNakshatras(): CalcNakshatra[] {
  return nakshatras.map((n) => ({
    slug: n.slug,
    number: n.number,
    name: n.name,
    rashi: n.rashi,
    deity: n.deity,
    tree: { en: n.tree.en, mr: n.tree.mr, sanskrit: n.tree.sanskrit, botanicalName: n.tree.botanicalName, family: n.tree.family },
    summary: n.summary,
    conflicting: n.sourceVerification === "conflicting",
    sourceComparison: n.sourceVerification === "conflicting" ? n.sourceComparison : undefined,
    safety: n.safety,
  }));
}
