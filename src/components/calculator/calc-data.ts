import { nakshatras } from "@/data/nakshatras";
import type { CalcNakshatra } from "./types";

/** Server-side: build the small dataset the calculator UI needs. */
export function getCalcNakshatras(): CalcNakshatra[] {
  return nakshatras.map((n) => ({
    slug: n.slug,
    number: n.number,
    name: n.name,
    tree: { en: n.tree.en, mr: n.tree.mr, botanicalName: n.tree.botanicalName },
    summary: { tree: n.summary.tree, tradition: n.summary.tradition, ecology: n.summary.ecology },
    conflicting: n.sourceVerification === "conflicting",
  }));
}
