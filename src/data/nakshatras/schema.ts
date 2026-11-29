import { z } from "zod";

/**
 * Nakshatra editorial content schema.
 *
 * Source of truth: Notion "२७ नक्षत्रे | 27 Nakshatras" database (read-only export).
 * Marathi text is transcribed from Notion. English text is a DRAFT translation
 * prepared during development and must be reviewed before launch
 * (see `translation.en`).
 *
 * Inline markup in text: `**bold**` and `*italic*` only.
 */

export const localized = z.object({ mr: z.string(), en: z.string() });
export type Localized = z.infer<typeof localized>;

/** Notion status labels used on each fact. */
export const factTag = z.enum([
  "verified", // ✅ पडताळलेली माहिती
  "traditional", // 📜 पारंपरिक संदर्भ — not a scientific claim
  "researching", // 🔍 संशोधनाधीन — independent verification pending
  "conflict", // ⚠️ स्रोतांमध्ये मतभेद
  "unavailable", // ❔ माहिती उपलब्ध नाही
]);
export type FactTag = z.infer<typeof factTag>;

export const fact = localized.extend({ tag: factTag.optional() });
export type Fact = z.infer<typeof fact>;

export const sourceRef = z.object({
  /** key into src/data/sources.ts */
  sourceId: z.string(),
  detail: localized.optional(),
  url: z.string().url().optional(),
});

export const nakshatraSchema = z.object({
  slug: z.string(),
  number: z.number().int().min(1).max(27),
  notionPageId: z.string(),
  name: localized,
  rashi: localized,
  deity: localized,
  tree: z.object({
    mr: z.string(),
    en: z.string(),
    sanskrit: z.string().optional(),
    botanicalName: z.string(),
    /** e.g. synonyms / uncertainty notes, kept verbatim from Notion */
    botanicalNote: localized.optional(),
    family: z.string(),
    type: z.array(localized),
  }),
  alternativeTrees: localized.optional(),
  /** Date table (दाते सारणी) — traditional companions */
  kshemkarTree: z.string().optional(),
  dharyaushadhi: z.string().optional(),
  bookPages: z.string(),
  sourceVerification: z.enum(["verified", "partially-verified", "conflicting", "unverified"]),
  contentStatus: z.enum(["not-started", "researching", "needs-review", "verified"]),
  sourceComparison: localized,
  summary: z.object({
    intro: localized,
    tree: localized,
    tradition: localized,
    ecology: localized,
  }),
  safety: localized.optional(),
  sections: z.object({
    nakshatra: z.array(fact),
    identity: z.array(fact),
    cultural: z.array(fact),
    botanical: z.array(fact),
    cultivation: z.array(fact),
    uses: z.array(fact),
    ecology: z.array(fact),
  }),
  sources: z.array(sourceRef),
  /** null until an authentic, licensed photograph is supplied */
  image: z
    .object({ src: z.string(), alt: localized, credit: z.string() })
    .nullable(),
  translation: z.object({ en: z.enum(["draft", "reviewed"]) }),
});

export type Nakshatra = z.infer<typeof nakshatraSchema>;
