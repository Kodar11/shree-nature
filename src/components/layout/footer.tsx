import { getTranslations } from "next-intl/server";
import { ArrowRight, Mail, MoonStar, Phone } from "lucide-react";
import { InstagramIcon } from "@/components/art/instagram-icon";
import { Link } from "@/i18n/navigation";
import { businessIdentity, siteConfig } from "@/lib/config";
import { currentYear } from "@/lib/year";
import { Reveal } from "@/components/motion/reveal";
import { ConstellationArc, GrowingTree, Hills, StarField } from "@/components/art/illustrations";
import { Logo } from "./logo";
import { LanguageSwitcher } from "./language-switcher";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const tc = await getTranslations("closer");
  const tx = await getTranslations("footerExtra");
  const tb = await getTranslations("brand");
  const tf = await getTranslations("nav");

  const columns = [
    {
      title: t("explore"),
      links: [
        { href: "/discover", label: t("discover") },
        { href: "/nakshatra", label: t("trees") },
        { href: "/journal", label: t("journal") },
        { href: "/products/complete-nakshatra-tree-kit", label: t("kit") },
        { href: "/family-order", label: tf("family") },
      ],
    },
    {
      title: t("company"),
      links: [
        { href: "/about", label: t("about") },
        { href: "/contact", label: t("contact") },
        { href: "/faq", label: t("faq") },
      ],
    },
    {
      title: t("policies"),
      links: [
        { href: "/policies/terms", label: t("terms") },
        { href: "/policies/privacy", label: t("privacy") },
        { href: "/policies/cancellation-refund", label: t("refund") },
        { href: "/policies/shipping-delivery", label: t("shipping") },
      ],
    },
  ];
  const tel = siteConfig.supportPhone?.replace(/[^\d+]/g, "");

  return (
    <footer className="mt-auto text-cream">
      {/* Closing story band */}
      <section className="bg-night relative overflow-hidden">
        <StarField count={50} seed={21} />
        <div className="container-page relative grid items-end gap-8 pt-20 pb-0 md:grid-cols-[1.3fr_1fr]">
          <Reveal className="pb-16 md:pb-24">
            <ConstellationArc className="mb-6 w-40 opacity-90" />
            <h2 className="text-balance max-w-xl text-3xl text-cream sm:text-5xl">{tc("title")}</h2>
            <p className="mt-4 max-w-md text-lg text-cream/75">{tc("text")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/discover" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-7 font-semibold text-forest-900 transition-transform hover:-translate-y-0.5">
                <MoonStar className="size-4" aria-hidden /> {tc("cta")}
              </Link>
              <Link href="/nakshatra" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cream/30 px-7 font-semibold text-cream hover:bg-white/10">
                {tc("secondary")} <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </Reveal>
          <Reveal variant="fade" className="relative mx-auto -mb-2 w-64 sm:w-80" aria-hidden>
            <GrowingTree className="w-full" />
          </Reveal>
        </div>
        <Hills base="#173d2d" className="relative -mt-10 h-16 sm:h-24" />
      </section>

      <div className="bg-forest">
        <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <Logo size={56} />
              <span className="font-serif text-xl font-semibold text-cream">Shree Nature</span>
            </Link>
            <p className="mt-4 max-w-sm text-cream/75">{tb("description")}</p>
            <ul className="mt-6 space-y-2.5 text-sm">
              {siteConfig.supportEmail ? (
                <li>
                  <a href={`mailto:${siteConfig.supportEmail}`} className="flex items-center gap-2.5 text-cream/85 hover:text-white">
                    <Mail className="size-4 text-gold" aria-hidden /> {siteConfig.supportEmail}
                  </a>
                </li>
              ) : null}
              {siteConfig.supportPhone ? (
                <li>
                  <a href={`tel:${tel}`} className="flex items-center gap-2.5 text-cream/85 hover:text-white">
                    <Phone className="size-4 text-gold" aria-hidden /> {siteConfig.supportPhone}
                    <span className="text-cream/50">· {tx("call")}</span>
                  </a>
                </li>
              ) : null}
              <li>
                <a href={siteConfig.instagram.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-cream/85 hover:text-white">
                  <InstagramIcon className="size-4 text-gold" /> @{siteConfig.instagram.handle}
                </a>
              </li>
            </ul>
            <p className="mt-5 text-sm text-cream/55">{tx("founder", { name: businessIdentity.ownerName })}</p>
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="mb-4 font-serif text-lg text-gold">{col.title}</p>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-cream/80 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="border-t border-white/10">
          <div className="container-page flex flex-col gap-4 py-6 text-sm text-cream/65 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p>{t("copyright", { year: await currentYear() })}</p>
              <p className="mt-1 text-cream/50">{t("traditionNote")}</p>
            </div>
            <LanguageSwitcher tone="dark" />
          </div>
        </div>
      </div>
    </footer>
  );
}
