import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { BookOpen, Leaf, Scale, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/layout/logo";
import { buttonVariants } from "@/components/ui/button";
import { pageMetadata } from "@/lib/seo";
import { pick } from "@/lib/utils";

const copy = {
  title: { en: "About Shree Nature", mr: "श्री नेचरविषयी" },
  description: {
    en: "Why Shree Nature exists, how we research the 27 Nakshatra trees, and the principles we follow.",
    mr: "श्री नेचर का सुरू झाले, २७ नक्षत्र वृक्षांचे संशोधन आम्ही कसे करतो आणि आमची तत्त्वे.",
  },
  lead: {
    en: "Shree Nature connects people with nature through the traditional wisdom of the 27 Nakshatra trees. We want more people to plant a tree that means something to them — and to look after it well.",
    mr: "२७ नक्षत्र वृक्षांच्या पारंपरिक ज्ञानातून श्री नेचर माणसांना निसर्गाशी जोडते. अधिकाधिक लोकांनी त्यांच्यासाठी अर्थपूर्ण असलेला वृक्ष लावावा — आणि त्याची चांगली काळजी घ्यावी, हीच आमची इच्छा.",
  },
  principles: [
    {
      icon: BookOpen,
      title: { en: "Researched, with sources", mr: "स्रोतांसह संशोधन" },
      text: {
        en: "Every tree association was compared across an original Marathi book, the Date Panchang table and other references. Where they disagree, we show each view.",
        mr: "प्रत्येक वृक्ष जोडणी मूळ मराठी पुस्तक, दाते पंचांग सारणी व इतर संदर्भांशी तुलना करून तपासली आहे. मतभेद असल्यास प्रत्येक मत दाखवले आहे.",
      },
    },
    {
      icon: Scale,
      title: { en: "Tradition and science kept apart", mr: "परंपरा व विज्ञान वेगळे" },
      text: {
        en: "Cultural beliefs are labelled as tradition. Botanical facts carry their own sources. We make no claims about health, luck or destiny.",
        mr: "सांस्कृतिक श्रद्धा ‘पारंपरिक’ म्हणून दर्शवल्या आहेत. वनस्पतिशास्त्रीय माहितीचे स्वतंत्र स्रोत दिले आहेत. आरोग्य, भाग्य किंवा नशिबाबद्दल आम्ही दावे करत नाही.",
      },
    },
    {
      icon: ShieldCheck,
      title: { en: "Privacy first", mr: "गोपनीयतेला प्राधान्य" },
      text: {
        en: "Your birth details never leave your browser. We keep only what's needed to deliver an order.",
        mr: "तुमचे जन्मतपशील तुमच्या ब्राउझरबाहेर जात नाहीत. ऑर्डर पोहोचवण्यासाठी आवश्यक तेवढीच माहिती आम्ही ठेवतो.",
      },
    },
    {
      icon: Leaf,
      title: { en: "Trees that can thrive", mr: "रुजू शकणारे वृक्ष" },
      text: {
        en: "Each tree page explains its real needs — space, soil, water, safety — so it is planted where it can grow.",
        mr: "प्रत्येक वृक्ष पानावर त्याच्या खऱ्या गरजा — जागा, माती, पाणी, सुरक्षितता — दिल्या आहेत, जेणेकरून तो वाढू शकेल अशा ठिकाणी लावला जाईल.",
      },
    },
  ],
  team: {
    en: "Shree Nature is based in Maharashtra. More about the people behind it will be added here.",
    mr: "श्री नेचर महाराष्ट्रात आहे. यामागील व्यक्तींविषयी अधिक माहिती येथे लवकरच जोडली जाईल.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  return pageMetadata({ locale, path: "/about", title: pick(copy.title, locale), description: pick(copy.description, locale) });
}

export default async function AboutPage() {
  const locale = await rootLocale();
  return (
    <div className="container-page py-12 sm:py-16">
      <div className="grid items-center gap-8 md:grid-cols-[auto_1fr]">
        <Logo size={160} className="mx-auto" />
        <div className="max-w-2xl">
          <h1 className="text-4xl sm:text-5xl">{pick(copy.title, locale)}</h1>
          <p className="mt-4 text-xl text-charcoal/90">{pick(copy.lead, locale)}</p>
        </div>
      </div>
      <div className="mt-14 grid gap-5 sm:grid-cols-2">
        {copy.principles.map((p) => (
          <div key={p.title.en} className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
            <p.icon className="size-7 text-gold-700" aria-hidden />
            <h2 className="mt-3 text-xl">{pick(p.title, locale)}</h2>
            <p className="mt-2 text-muted">{pick(p.text, locale)}</p>
          </div>
        ))}
      </div>
      {/* TODO(owner): founder/team story — do not invent history or credentials. */}
      <p className="mt-10 max-w-2xl text-muted">{pick(copy.team, locale)}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/nakshatra" className={buttonVariants({ size: "lg" })}>{locale === "mr" ? "२७ वृक्ष पाहा" : "Explore the 27 trees"}</Link>
        <Link href="/contact" className={buttonVariants({ variant: "secondary", size: "lg" })}>{locale === "mr" ? "संपर्क" : "Contact us"}</Link>
      </div>
    </div>
  );
}
