/**
 * Journal registry. Article bodies are MDX files at
 * src/content/journal/<locale>/<slug>.mdx; metadata lives here so listings
 * and sitemaps don't need to compile MDX.
 *
 * Editorial rule: publish only original, sourced, useful articles. Proposed
 * topics that are not yet written are tracked in docs/content-inventory.md —
 * never stubbed here.
 */
export type JournalCategory = "nakshatra" | "trees" | "gardening" | "culture";

export interface Article {
  slug: string;
  category: JournalCategory;
  title: { en: string; mr?: string };
  description: { en: string; mr?: string };
  /** ISO date */
  published: string;
  updated?: string;
  author: string;
  /** Null until a named expert has reviewed it. */
  reviewer: string | null;
  readingMinutes: number;
  locales: ("en" | "mr")[];
  relatedNakshatras: string[];
  relatedArticles: string[];
  references: { title: string; detail?: string; url?: string }[];
  status: "review-pending" | "reviewed";
}

export const articles: Article[] = [
  {
    slug: "what-are-nakshatra-trees",
    category: "nakshatra",
    title: { en: "What are Nakshatra trees?", mr: "नक्षत्र वृक्ष म्हणजे काय?" },
    description: {
      en: "The 27 Nakshatras, the tradition of linking each with a tree, and how we checked which tree belongs to which Nakshatra.",
      mr: "२७ नक्षत्रे कोणती, प्रत्येक नक्षत्राचा एक वृक्ष मानण्याची परंपरा कशी आहे, आणि कोणता वृक्ष कोणत्या नक्षत्राचा हे आम्ही कसे पडताळले.",
    },
    published: "2026-11-29",
    author: "Shree Nature editorial team",
    reviewer: null,
    readingMinutes: 5,
    locales: ["en", "mr"],
    relatedNakshatras: ["ashwini", "pushya", "magha", "vishakha", "anuradha", "shatabhisha"],
    relatedArticles: ["how-to-find-your-birth-nakshatra"],
    references: [
      { title: "वाढदिवसाचे झाड — एकनाथ कुंभार", detail: "Majestic Publishing House, Mumbai · ISBN 978-81-934640-4-5 · Nakshatra section, pp. 19–73" },
      { title: "नक्षत्र : देवता आणि वृक्ष — ed. Date Panchangkarte", detail: "Jeevan Vikas Prakashan, Pune · table on p. 10" },
      { title: "Plants of the World Online (POWO), Royal Botanic Gardens, Kew", url: "https://powo.science.kew.org/" },
    ],
    status: "review-pending",
  },
  {
    slug: "how-to-find-your-birth-nakshatra",
    category: "nakshatra",
    title: { en: "How to find your birth Nakshatra", mr: "तुमचे जन्मनक्षत्र कसे शोधायचे?" },
    description: {
      en: "What you need (date and time of birth), how the calculation works, why the birth time matters, and what to do near a Nakshatra boundary.",
      mr: "त्यासाठी काय लागते (जन्मतारीख आणि वेळ), गणना कशी होते, जन्मवेळ इतकी महत्त्वाची का, आणि जन्म नक्षत्र बदलण्याच्या वेळेजवळ असेल तर काय करायचे.",
    },
    published: "2026-11-29",
    author: "Shree Nature editorial team",
    reviewer: null,
    readingMinutes: 4,
    locales: ["en", "mr"],
    relatedNakshatras: ["rohini", "shatabhisha", "purva-bhadrapada"],
    relatedArticles: ["what-are-nakshatra-trees"],
    references: [
      { title: "Astronomy Engine (open-source ephemeris library), Don Cross", url: "https://github.com/cosinekitty/astronomy" },
      { title: "Swiss Ephemeris documentation — sidereal modes (Lahiri)", url: "https://www.astro.com/swisseph/swisseph.htm" },
      { title: "Capitaine, Wallace & Chapront (2003), “Expressions for IAU 2000 precession quantities”, A&A 412, 567–586" },
    ],
    status: "review-pending",
  },
  {
    slug: "caring-for-a-young-sapling",
    category: "gardening",
    title: { en: "Caring for a young sapling: the first year", mr: "छोट्या रोपाची काळजी: पहिले वर्ष" },
    description: {
      en: "Practical, tree-agnostic basics for the first twelve months — where to place the pot, watering, when to transplant, and what not to do.",
      mr: "पहिल्या बारा महिन्यांतल्या महत्त्वाच्या गोष्टी — कुंडी कुठे ठेवायची, पाणी किती द्यायचे, रोप जमिनीत कधी लावायचे आणि काय टाळायचे.",
    },
    published: "2026-11-29",
    author: "Shree Nature editorial team",
    reviewer: null,
    readingMinutes: 5,
    locales: ["en", "mr"],
    relatedNakshatras: ["vishakha", "chitra", "uttara-bhadrapada"],
    relatedArticles: ["what-are-nakshatra-trees"],
    references: [
      { title: "Per-tree cultivation notes compiled in the Shree Nature Nakshatra knowledge base (sources listed on each tree page)" },
    ],
    status: "review-pending",
  },
];

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

export function articlesForNakshatra(slug: string): Article[] {
  return articles.filter((a) => a.relatedNakshatras.includes(slug));
}
