import { getTranslations } from "next-intl/server";
import { Mail, Phone } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/config";
import { currentYear } from "@/lib/year";
import { Logo } from "./logo";
import { LanguageSwitcher } from "./language-switcher";

export async function SiteFooter() {
  const t = await getTranslations("footer");

  const columns = [
    {
      title: t("explore"),
      links: [
        { href: "/discover", label: t("discover") },
        { href: "/nakshatra", label: t("trees") },
        { href: "/products/complete-nakshatra-tree-kit", label: t("kit") },
        { href: "/journal", label: t("journal") },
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

  return (
    <footer className="mt-auto bg-forest text-cream">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <Logo size={56} />
            <span className="font-serif text-xl font-semibold text-cream">Shree Nature</span>
          </Link>
          <p className="mt-4 max-w-sm text-cream/80">{t("tagline")}</p>
          <div className="mt-6 space-y-2 text-sm">
            <p className="font-semibold text-cream">{t("support")}</p>
            {siteConfig.supportEmail ? (
              <a href={`mailto:${siteConfig.supportEmail}`} className="flex items-center gap-2 text-cream/85 hover:text-white">
                <Mail className="size-4" aria-hidden /> {siteConfig.supportEmail}
              </a>
            ) : (
              <p className="flex items-center gap-2 text-cream/60">
                <Mail className="size-4" aria-hidden /> {t("supportPending")}
              </p>
            )}
            {siteConfig.supportPhone ? (
              <a href={`tel:${siteConfig.supportPhone}`} className="flex items-center gap-2 text-cream/85 hover:text-white">
                <Phone className="size-4" aria-hidden /> {siteConfig.supportPhone}
              </a>
            ) : null}
          </div>
          {/* TODO(owner): add social links once accounts are confirmed. */}
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="mb-4 font-serif text-lg text-gold">{col.title}</p>
            <ul className="space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-cream/85 hover:text-white hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-4 py-6 text-sm text-cream/70 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p>{t("copyright", { year: await currentYear() })}</p>
            <p className="mt-1 text-cream/55">{t("traditionNote")}</p>
          </div>
          <LanguageSwitcher tone="dark" />
        </div>
      </div>
    </footer>
  );
}
