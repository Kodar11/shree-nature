/** Client-safe subset of Nakshatra data passed from server components. */
export interface CalcNakshatra {
  slug: string;
  number: number;
  name: { en: string; mr: string };
  tree: { en: string; mr: string; botanicalName: string };
  summary: { tree: { en: string; mr: string }; tradition: { en: string; mr: string }; ecology: { en: string; mr: string } };
  conflicting: boolean;
}

export type CalcOutcome =
  | { kind: "exact"; number: number; pada: number; nearBoundary: boolean }
  | { kind: "whole-day"; number: number }
  | { kind: "ambiguous"; options: { number: number; fromIst: string; toIst: string }[] };
