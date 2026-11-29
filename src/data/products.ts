/**
 * Product catalogue — the single place to change product text, price and images.
 *
 * LOCKED DECISION: one product at launch — the Complete Nakshatra Tree Kit —
 * offered for all 27 tree associations.
 *
 * ⚠️ The price below is a PLACEHOLDER for the demo store. It is not a
 * confirmed commercial price. Change `placeholderPricePaise` (integer paise)
 * once the owner confirms pricing, and set `isDemo: false` only together with
 * the live-launch checklist in docs/deployment-checklist.md.
 */
export interface Product {
  productId: string;
  sku: string;
  slug: string;
  name: { en: string; mr: string };
  shortDescription: { en: string; mr: string };
  fullDescription: { en: string; mr: string };
  images: { src: string; alt: { en: string; mr: string }; isSample: boolean }[];
  includedItems: { en: string; mr: string }[];
  placeholderPricePaise: number;
  currency: "INR";
  availability: "demo" | "in_stock" | "out_of_stock";
  isDemo: boolean;
  category: "planting-kit";
  /** Every Nakshatra association is available for this kit. */
  applicableTreeVariants: "all";
}

export const COMPLETE_KIT: Product = {
  productId: "complete-nakshatra-tree-kit",
  sku: "SN-KIT-COMPLETE",
  slug: "complete-nakshatra-tree-kit",
  name: { en: "Complete Nakshatra Tree Kit", mr: "संपूर्ण नक्षत्र वृक्ष किट" },
  shortDescription: {
    en: "Your Nakshatra tree, with everything needed to plant it and help it thrive.",
    mr: "तुमचा नक्षत्र वृक्ष — लागवड आणि संगोपनासाठी लागणाऱ्या सर्व वस्तूंसह.",
  },
  fullDescription: {
    en: "A thoughtfully packed planting kit built around the tree traditionally associated with your Nakshatra. It brings together a young plant, planting essentials and a printed guide, so that anyone — even a first-time gardener — can plant the tree and care for it through its early years. Each kit is prepared for one person and their associated tree; order several to give every member of the family their own tree.",
    mr: "तुमच्या नक्षत्राशी पारंपरिकरीत्या जोडलेल्या वृक्षाभोवती तयार केलेले, काळजीपूर्वक बांधलेले लागवड किट. त्यात रोप, लागवडीच्या आवश्यक वस्तू आणि छापील मार्गदर्शिका आहे — जेणेकरून पहिल्यांदा बाग करणारेही वृक्ष लावून त्याच्या सुरुवातीच्या वर्षांत काळजी घेऊ शकतील. प्रत्येक किट एका व्यक्तीसाठी व त्यांच्या वृक्षासाठी असते; कुटुंबातील प्रत्येकासाठी स्वतंत्र किट मागवू शकता.",
  },
  images: [
    {
      src: "/images/products/sample-kit-open-box.webp",
      alt: {
        en: "Sample packaging concept: the Shree Nature kit box open, showing a young plant, care guide, keychain, trowel, planting mix and fertiliser",
        mr: "नमुना पॅकेजिंग संकल्पना: उघडलेला श्री नेचर किट बॉक्स — रोप, मार्गदर्शिका, कीचेन, खुरपे, लागवड मिश्रण व खत",
      },
      isSample: true,
    },
    {
      src: "/images/products/sample-kit-specification.webp",
      alt: {
        en: "Sample packaging specification sheet showing the kit's box, compartments, cards and item sizes",
        mr: "नमुना पॅकेजिंग तपशील पत्रक — बॉक्स, कप्पे, कार्ड्स व वस्तूंचे आकार",
      },
      isSample: true,
    },
  ],
  // Composition from the supplied packaging specification (sample, not final).
  includedItems: [
    { en: "1 live plant of your Nakshatra tree (6–8 inch pot)", mr: "तुमच्या नक्षत्र वृक्षाचे १ जिवंत रोप (६–८ इंच कुंडी)" },
    { en: "Gardening trowel", mr: "बागकामाचे खुरपे" },
    { en: "Planting mix — cocopeat + compost (~1.5 kg)", mr: "लागवड मिश्रण — कोकोपीट + कंपोस्ट (~१.५ किलो)" },
    { en: "Organic fertiliser — neem cake (~250 g)", mr: "सेंद्रिय खत — निंबोळी पेंड (~२५० ग्रॅम)" },
    { en: "Plant care guide booklet", mr: "रोप संगोपन मार्गदर्शिका पुस्तिका" },
    { en: "Nakshatra tree card (tree information)", mr: "नक्षत्र वृक्ष कार्ड (वृक्षाची माहिती)" },
    { en: "Welcome card", mr: "स्वागत कार्ड" },
    { en: "Shree Nature keychain", mr: "श्री नेचर कीचेन" },
  ],
  placeholderPricePaise: 149_900, // ₹1,499 — SAMPLE PRICE, not confirmed
  currency: "INR",
  availability: "demo",
  isDemo: true,
  category: "planting-kit",
  applicableTreeVariants: "all",
};

export const products: Product[] = [COMPLETE_KIT];

export function getProduct(productId: string): Product | undefined {
  return products.find((p) => p.productId === productId);
}

/**
 * Delivery charge in paise. `null` = not yet configured; the UI then says
 * shipping will be confirmed and no delivery charge is added.
 * TODO(owner): confirm delivery pricing.
 */
export const DELIVERY_CHARGE_PAISE: number | null = null;

/** Sensible limits for a single order. */
export const ORDER_LIMITS = {
  maxLines: 20,
  maxQuantityPerLine: 10,
  maxTotalKits: 50,
} as const;
