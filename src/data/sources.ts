/**
 * Source registry, transcribed from the Notion database
 * "संदर्भ आणि संशोधन स्रोत | Sources & References". Attribution is preserved
 * verbatim; `reliability` mirrors the Notion "Reliability / Verification" field.
 */
export type SourceReliability =
  | "traditional-reference"
  | "authoritative"
  | "credible-secondary"
  | "low-commercial";

export interface Source {
  id: string;
  title: string;
  author?: string;
  type: "book" | "botanical-database" | "botanical-institution" | "educational-website" | "nursery-website" | "booklet";
  reliability: SourceReliability;
  url?: string;
  accessed?: string;
  note?: { mr: string; en: string };
}

export const sources: Record<string, Source> = {
  "vadhdivsache-zaad": {
    id: "vadhdivsache-zaad",
    title: "वाढदिवसाचे झाड",
    author: "एकनाथ कुंभार · मॅजेस्टिक पब्लिशिंग हाऊस, मुंबई · ISBN 978-81-934640-4-5",
    type: "book",
    reliability: "traditional-reference",
    accessed: "2026-11-26",
    note: {
      mr: "मूळ पुस्तकाशी तपासले. पुस्तकातील औषधी/ज्योतिषीय दावे पारंपरिक म्हणूनच घ्यावेत.",
      en: "Checked against the original book. Medicinal or astrological claims in it are presented here as tradition only.",
    },
  },
  "date-nakshatra-devata-vruksha": {
    id: "date-nakshatra-devata-vruksha",
    title: "नक्षत्र : देवता आणि वृक्ष",
    author: "संपादक: दाते पंचांगकर्ते · जीवन विकास प्रकाशन, पुणे",
    type: "book",
    reliability: "traditional-reference",
    accessed: "2026-11-26",
    note: {
      mr: "संकीर्ण सारणी, पान १० — स्वतंत्र तुलना स्रोत.",
      en: "Miscellaneous table, p. 10 — an independent comparison source.",
    },
  },
  "nursery-booklet": {
    id: "nursery-booklet",
    title: "२७ नक्षत्रवृक्ष — माहिती, ओळख, उपयोग, लागवड व संवर्धन (नर्सरी संदर्भ पुस्तिका)",
    type: "booklet",
    reliability: "credible-secondary",
    accessed: "2026-11-22",
    note: {
      mr: "पुस्तकाचा सारांश + पूरक वनस्पतिशास्त्रीय नोंदी. Botanical names पुस्तिकाकर्त्याने जोडलेली आहेत.",
      en: "Book summary plus supplementary botanical notes. Botanical names were added by the booklet's compiler.",
    },
  },
  "siddhanath-nursery": {
    id: "siddhanath-nursery",
    title: "Siddhanath Nursery — नक्षत्र वृक्ष पाने",
    author: "Siddhanath Nursery, Anawali",
    type: "nursery-website",
    reliability: "low-commercial",
    url: "https://www.shiddanathnursery.com/nakshatra/nakshatra.html",
    accessed: "2026-11-22",
    note: {
      mr: "काही पानांवर माहिती AI द्वारे तयार केल्याची तळटीप — वनस्पतिशास्त्रीय दाव्यांसाठी प्रमाण मानू नये.",
      en: "Some pages are footnoted as AI-generated — not used as an authority for botanical claims.",
    },
  },
  powo: {
    id: "powo",
    title: "Plants of the World Online (POWO)",
    author: "Royal Botanic Gardens, Kew",
    type: "botanical-database",
    reliability: "authoritative",
    url: "https://powo.science.kew.org/",
    accessed: "2026-11-22",
  },
  "powo-ficus-lacor": {
    id: "powo-ficus-lacor",
    title: "POWO — Ficus lacor",
    author: "Royal Botanic Gardens, Kew",
    type: "botanical-database",
    reliability: "authoritative",
    url: "https://powo.science.kew.org/taxon/853069-1",
    accessed: "2026-11-26",
  },
  wfo: {
    id: "wfo",
    title: "World Flora Online (WFO)",
    author: "World Flora Online Consortium",
    type: "botanical-database",
    reliability: "authoritative",
    url: "https://list.worldfloraonline.org/wfo-0000186808",
    accessed: "2026-11-22",
  },
  "nparks-mesua": {
    id: "nparks-mesua",
    title: "NParks Flora & Fauna Web — Mesua ferrea",
    author: "National Parks Board, Singapore",
    type: "botanical-institution",
    reliability: "authoritative",
    url: "https://www.nparks.gov.sg/florafaunaweb/flora/3/0/3023",
    accessed: "2026-11-22",
  },
  "eflora-sapindus": {
    id: "eflora-sapindus",
    title: "eFlora of India — Sapindus trifoliatus",
    author: "efloraofindia community",
    type: "educational-website",
    reliability: "credible-secondary",
    url: "https://efloraofindia.com/efi/sapindus-laurifolius/",
    accessed: "2026-11-22",
  },
  "kerala-sapindus": {
    id: "kerala-sapindus",
    title: "University of Kerala Digital Garden — Sapindus trifoliatus",
    author: "University of Kerala",
    type: "botanical-institution",
    reliability: "credible-secondary",
    url: "https://keralauniversity.ac.in/digital_garden/380.html",
    accessed: "2026-11-22",
  },
  "eflora-mitragyna": {
    id: "eflora-mitragyna",
    title: "eFlora of India / Flowers of India — Mitragyna parvifolia",
    author: "efloraofindia; flowersofindia.net",
    type: "educational-website",
    reliability: "credible-secondary",
    url: "https://efloraofindia.com/?p=1298962",
    accessed: "2026-11-26",
  },
};

export function getSource(id: string): Source | undefined {
  return sources[id];
}
