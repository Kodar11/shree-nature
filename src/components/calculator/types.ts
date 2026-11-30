type L = { en: string; mr: string };

/** Client-safe subset of Nakshatra data passed from server components. */
export interface CalcNakshatra {
  slug: string;
  number: number;
  name: L;
  rashi: L;
  deity: L;
  tree: { en: string; mr: string; sanskrit?: string; botanicalName: string; family: string };
  summary: { intro: L; tree: L; tradition: L; ecology: L };
  conflicting: boolean;
  /** Only set for Nakshatras whose sources disagree. */
  sourceComparison?: L;
  safety?: L;
}

export type CalcOutcome =
  | { kind: "exact"; number: number; pada: number; nearBoundary: boolean }
  | { kind: "whole-day"; number: number }
  | { kind: "ambiguous"; options: { number: number; fromIst: string; toIst: string }[] };
