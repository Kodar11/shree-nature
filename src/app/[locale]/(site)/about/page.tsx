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
  title: { en: "We help people plant a tree that means something to them.", mr: "आम्ही लोकांना त्यांच्यासाठी अर्थपूर्ण असा वृक्ष लावायला मदत करतो." },
  description: {
    en: "Why Shree Nature exists, how we research the 27 Nakshatra trees, and the principles we follow.",
    mr: "श्री नेचर का सुरू झाले, २७ नक्षत्र वृक्षांचे संशोधन आम्ही कसे करतो आणि आमची तत्त्वे.",
  },
  lead: {
    en: "Shree Nature connects people with nature through the traditional wisdom of the 27 Nakshatra trees. Every tree we help plant is a small, lasting good — for the family who plants it, and for everyone who later enjoys its shade.",
    mr: "२७ नक्षत्र वृक्षांच्या पारंपरिक ज्ञानातून श्री नेचर माणसांना निसर्गाशी जोडते. आम्ही लावायला मदत केलेला प्रत्येक वृक्ष हे एक छोटे, टिकणारे चांगले काम आहे — लावणाऱ्या कुटुंबासाठी आणि पुढे त्याच्या सावलीचा आनंद घेणाऱ्या सर्वांसाठी.",
  },
  whyEyebrow: { en: "Why we started", mr: "सुरुवात का केली" },
  whyTitle: { en: "An old custom, made easy again", mr: "जुनी प्रथा, पुन्हा सोपी" },
  whyText: {
    en: "Many families once knew the tree of their Nakshatra and planted it on special days. Today the knowledge is scattered and the right sapling is hard to find. We brought the research together, checked it carefully, and put everything needed to plant the tree into one box — so the custom is easy to keep, and good to the earth.",
    mr: "पूर्वी अनेक कुटुंबांना आपल्या नक्षत्राचा वृक्ष माहीत असे आणि ते खास दिवशी तो लावत. आज ही माहिती विखुरलेली आहे आणि योग्य रोप मिळणे कठीण आहे. आम्ही संशोधन एकत्र आणले, काळजीपूर्वक तपासले, आणि वृक्ष लावण्यासाठी लागणारे सर्व काही एका बॉक्समध्ये दिले — जेणेकरून ही प्रथा जपणे सोपे व्हावे आणि पृथ्वीसाठी चांगले ठरावे.",
  },
  principlesEyebrow: { en: "How we work", mr: "आमची कार्यपद्धती" },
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
  founderEyebrow: { en: "Who we are", mr: "आम्ही कोण" },
  founderTitle: { en: "Founded in Maharashtra by {name}", mr: "{name} यांनी महाराष्ट्रात सुरू केलेला उपक्रम" },
  founderText: {
    en: "Shree Nature is a small, founder-led venture. Questions, ideas or a story about your own Nakshatra tree? We'd love to hear from you.",
    mr: "श्री नेचर हा संस्थापकांच्या पुढाकाराने चालणारा छोटा उपक्रम आहे. प्रश्न, कल्पना किंवा तुमच्या नक्षत्र वृक्षाची गोष्ट? आम्हाला नक्की कळवा.",
  },
  ctaTrees: { en: "Explore the 27 trees", mr: "२७ वृक्ष पाहा" },
  ctaContact: { en: "Contact us", mr: "संपर्क" },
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
