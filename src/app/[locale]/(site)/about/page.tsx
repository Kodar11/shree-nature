import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { ArrowRight, BookOpen, Leaf, Mail, Phone, Scale, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/layout/logo";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { GrowingTree, Hills } from "@/components/art/illustrations";
import { InstagramIcon } from "@/components/art/instagram-icon";
import { buttonVariants } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/primitives";
import { businessIdentity, siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { pick } from "@/lib/utils";

const copy = {
  eyebrow: { en: "About Shree Nature", mr: "श्री नेचरविषयी" },
  title: { en: "We help people plant a tree that means something to them.", mr: "मनाशी नाते असलेला एक वृक्ष लावायला आम्ही तुम्हाला मदत करतो." },
  description: {
    en: "Why Shree Nature exists, how we research the 27 Nakshatra trees, and the principles we follow.",
    mr: "श्री नेचरची सुरुवात का झाली, २७ नक्षत्र वृक्षांचा अभ्यास आम्ही कसा करतो आणि कोणती तत्त्वे पाळतो.",
  },
  lead: {
    en: "Shree Nature connects people with nature through the traditional wisdom of the 27 Nakshatra trees. Every tree we help plant is a small, lasting good — for the family who plants it, and for everyone who later enjoys its shade.",
    mr: "२७ नक्षत्र वृक्षांच्या पारंपरिक ज्ञानातून श्री नेचर माणसाला निसर्गाशी जोडते. आमच्या मदतीने लावलेला प्रत्येक वृक्ष हे एक छोटेसे पण कायम टिकणारे सत्कर्म आहे — तो लावणाऱ्या कुटुंबासाठी, आणि पुढे त्याच्या सावलीत विसावणाऱ्या प्रत्येकासाठी.",
  },
  whyEyebrow: { en: "Why we started", mr: "सुरुवात कशी झाली" },
  whyTitle: { en: "An old custom, made easy again", mr: "जुनी प्रथा, नव्याने सोपी" },
  whyText: {
    en: "Many families once knew the tree of their Nakshatra and planted it on special days. Today the knowledge is scattered and the right sapling is hard to find. We brought the research together, checked it carefully, and put everything needed to plant the tree into one box — so the custom is easy to keep, and good to the earth.",
    mr: "पूर्वी अनेक घरांत आपल्या नक्षत्राचा वृक्ष कोणता हे माहीत असायचे, आणि एखाद्या खास दिवशी तो आवर्जून लावला जायचा. आज ही माहिती इकडे-तिकडे विखुरलेली आहे आणि योग्य रोप मिळणेही कठीण झाले आहे. म्हणून आम्ही सगळे संशोधन एकत्र केले, ते काळजीपूर्वक तपासले आणि वृक्ष लावण्यासाठी लागणारे सर्व काही एकाच बॉक्समध्ये आणले — ही प्रथा जपणे सोपे व्हावे आणि त्याचा फायदा धरणीमातेलाही व्हावा, म्हणून.",
  },
  principlesEyebrow: { en: "How we work", mr: "आम्ही कसे काम करतो" },
  principles: [
    {
      icon: BookOpen,
      title: { en: "Researched, with sources", mr: "संदर्भांसह संशोधन" },
      text: {
        en: "Every tree association was compared across an original Marathi book, the Date Panchang table and other references. Where they disagree, we show each view.",
        mr: "नक्षत्र आणि वृक्षाची प्रत्येक जोडणी मूळ मराठी पुस्तक, दाते पंचांगातील सारणी आणि इतर संदर्भ यांच्याशी ताडून पाहिली आहे. जिथे मतभेद आहेत, तिथे प्रत्येक मत स्वतंत्रपणे मांडले आहे.",
      },
    },
    {
      icon: Scale,
      title: { en: "Tradition and science kept apart", mr: "परंपरा आणि विज्ञान — वेगवेगळे" },
      text: {
        en: "Cultural beliefs are labelled as tradition. Botanical facts carry their own sources. We make no claims about health, luck or destiny.",
        mr: "सांस्कृतिक श्रद्धांवर ‘पारंपरिक’ असे स्पष्ट लेबल लावले आहे. वनस्पतिशास्त्रीय माहितीसाठी वेगळे संदर्भ दिले आहेत. आरोग्य, भाग्य किंवा नशिबाबद्दल आम्ही कोणताही दावा करत नाही.",
      },
    },
    {
      icon: ShieldCheck,
      title: { en: "Privacy first", mr: "गोपनीयतेला प्राधान्य" },
      text: {
        en: "Your birth details never leave your browser. We keep only what's needed to deliver an order.",
        mr: "तुमचे जन्मतपशील तुमच्या ब्राउझरबाहेर कधीच जात नाहीत. ऑर्डर पोहोचवण्यासाठी जेवढी माहिती लागते, तेवढीच आम्ही ठेवतो.",
      },
    },
    {
      icon: Leaf,
      title: { en: "Trees that can thrive", mr: "नीट रुजतील असे वृक्ष" },
      text: {
        en: "Each tree page explains its real needs — space, soil, water, safety — so it is planted where it can grow.",
        mr: "प्रत्येक वृक्षाच्या पानावर त्याच्या खऱ्या गरजा — जागा, माती, पाणी आणि सुरक्षितता — दिल्या आहेत, म्हणजे तो नीट वाढू शकेल अशाच जागी लावला जाईल.",
      },
    },
  ],
  founderEyebrow: { en: "Who we are", mr: "आम्ही कोण आहोत" },
  founderTitle: { en: "Founded in Maharashtra by {name}", mr: "{name} यांनी महाराष्ट्रात सुरू केलेला उपक्रम" },
  founderText: {
    en: "Shree Nature is a small, founder-led venture. Questions, ideas or a story about your own Nakshatra tree? We'd love to hear from you.",
    mr: "श्री नेचर हा संस्थापकांनी स्वतः सुरू केलेला आणि चालवलेला एक छोटा उपक्रम आहे. काही प्रश्न, नवी कल्पना किंवा तुमच्या नक्षत्र वृक्षाची एखादी गोष्ट? आम्हाला नक्की सांगा — ऐकायला आवडेल.",
  },
  ctaTrees: { en: "Explore the 27 trees", mr: "२७ वृक्ष पाहा" },
  ctaContact: { en: "Contact us", mr: "आमच्याशी बोला" },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  return pageMetadata({ locale, path: "/about", title: pick(copy.eyebrow, locale), description: pick(copy.description, locale) });
}

export default async function AboutPage() {
  const locale = await rootLocale();
  const tel = siteConfig.supportPhone?.replace(/[^\d+]/g, "");
  return (
    <>
      <PageHero eyebrow={pick(copy.eyebrow, locale)} title={pick(copy.title, locale)} intro={pick(copy.lead, locale)} art={<Logo size={300} className="anim-float mx-auto h-auto w-56 shadow-2xl sm:w-72" />} />

      <section className="container-page grid items-center gap-10 py-20 md:grid-cols-2 sm:py-28">
        <Reveal variant="left" className="relative flex aspect-[4/3] items-end justify-center overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-[#f3ecd9] to-[#e4eadf]">
          <GrowingTree className="relative z-10 mb-6 w-1/2" glow={false} />
          <Hills tone="day" className="absolute inset-x-0 bottom-0 h-20" />
        </Reveal>
        <Reveal delay={150}>
          <Eyebrow>{pick(copy.whyEyebrow, locale)}</Eyebrow>
          <h2 className="text-balance text-3xl sm:text-4xl">{pick(copy.whyTitle, locale)}</h2>
          <p className="mt-4 text-lg text-charcoal/80">{pick(copy.whyText, locale)}</p>
        </Reveal>
      </section>

      <section className="bg-white py-20 sm:py-28">
        <div className="container-page">
          <Reveal className="mb-10">
            <Eyebrow>{pick(copy.principlesEyebrow, locale)}</Eyebrow>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2">
            {copy.principles.map((p, i) => (
              <Reveal key={p.title.en} delay={i * 100} className="card-lift rounded-[1.5rem] border border-line bg-cream-50 p-7">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-forest text-gold"><p.icon className="size-6" aria-hidden /></span>
                <h2 className="mt-5 text-xl">{pick(p.title, locale)}</h2>
                <p className="mt-2 text-muted">{pick(p.text, locale)}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-20 sm:py-28">
        <Reveal className="grid items-center gap-8 rounded-[2rem] border border-line bg-white p-7 shadow-[var(--shadow-soft)] sm:p-10 md:grid-cols-[auto_1fr]">
          <Logo size={120} className="mx-auto" />
          <div>
            <Eyebrow>{pick(copy.founderEyebrow, locale)}</Eyebrow>
            <h2 className="text-balance text-3xl">{pick(copy.founderTitle, locale).replace("{name}", businessIdentity.ownerName)}</h2>
            <p className="mt-3 text-lg text-charcoal/80">{pick(copy.founderText, locale)}</p>
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[0.97rem]">
              <li><a href={`mailto:${siteConfig.supportEmail}`} className="inline-flex items-center gap-2 text-forest hover:underline"><Mail className="size-4 text-gold-700" aria-hidden /> {siteConfig.supportEmail}</a></li>
              <li><a href={`tel:${tel}`} className="inline-flex items-center gap-2 text-forest hover:underline"><Phone className="size-4 text-gold-700" aria-hidden /> {siteConfig.supportPhone}</a></li>
              <li><a href={siteConfig.instagram.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-forest hover:underline"><InstagramIcon className="size-4 text-gold-700" /> @{siteConfig.instagram.handle}</a></li>
            </ul>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/nakshatra" className={buttonVariants({ size: "lg" })}>{pick(copy.ctaTrees, locale)} <ArrowRight aria-hidden /></Link>
              <Link href="/contact" className={buttonVariants({ variant: "secondary", size: "lg" })}>{pick(copy.ctaContact, locale)}</Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
