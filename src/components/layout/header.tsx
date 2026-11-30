"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, Menu, MoonStar, ShoppingBag, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useCart } from "@/components/cart/cart-provider";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";

/** Main navigation: the discovery journey first; product links stay reachable but quieter. */
const NAV = [
  { href: "/", key: "home" },
  { href: "/nakshatra", key: "trees" },
  { href: "/about", key: "about" },
  { href: "/journal", key: "journal" },
  { href: "/products/complete-nakshatra-tree-kit", key: "kit" },
] as const;

/** Mobile menu: big primary links, then a compact secondary group. */
const MOBILE_PRIMARY = [
  { href: "/", key: "home" },
  { href: "/nakshatra", key: "trees" },
  { href: "/about", key: "about" },
] as const;
const MOBILE_SECONDARY = [
  { href: "/journal", key: "journal" },
  { href: "/products/complete-nakshatra-tree-kit", key: "kit" },
  { href: "/family-order", key: "family" },
  { href: "/faq", key: "faq" },
  { href: "/contact", key: "contact" },
] as const;

function CartLink() {
  const { totalKits, hydrated } = useCart();
  const t = useTranslations("nav");
  return (
    <Link
      href="/cart"
      className="relative inline-flex size-11 items-center justify-center rounded-full text-cream/90 transition-colors hover:bg-white/10 hover:text-cream"
      aria-label={t("cartCount", { count: hydrated ? totalKits : 0 })}
    >
      <ShoppingBag className="size-5" aria-hidden />
      {hydrated && totalKits > 0 ? (
        <span key={totalKits} className="anim-pop absolute right-0.5 top-0.5 flex min-w-5 items-center justify-center rounded-full bg-gold px-1 text-xs font-bold text-forest-900 shadow">
          {totalKits}
        </span>
      ) : null}
    </Link>
  );
}

function SiteHeaderWithPath() {
  return <SiteHeaderShell pathname={usePathname()} />;
}

/** Wrapped in Suspense: on request-time routes the pathname streams in. */
export function SiteHeader() {
  return (
    <React.Suspense fallback={<SiteHeaderShell pathname={null} />}>
      <SiteHeaderWithPath />
    </React.Suspense>
  );
}

function SiteHeaderShell({ pathname }: { pathname: string | null }) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the mobile menu when the route changes
  React.useEffect(() => setOpen(false), [pathname]);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) =>
    pathname !== null && (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <header className="sticky top-0 z-40 px-2 pt-2 sm:px-3 sm:pt-3">
      <div
        className={cn(
          "glass-nav mx-auto flex h-16 max-w-[76rem] items-center gap-2 rounded-full border px-2 transition-all duration-500 sm:gap-3 sm:pl-2 sm:pr-2",
          scrolled ? "is-scrolled border-gold/25 shadow-[0_14px_34px_-16px_rgb(15_42_31/0.6)]" : "border-white/10 shadow-none",
        )}
      >
        <Link href="/" className="group flex shrink-0 items-center gap-2.5 rounded-full pr-2" aria-label="Shree Nature — home">
          <Logo size={48} priority className="ring-1 ring-gold/40 transition-transform duration-500 group-hover:rotate-6" />
          <span className="whitespace-nowrap font-serif text-lg font-semibold tracking-tight text-cream">Shree Nature</span>
        </Link>

        <nav aria-label="Main" className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-3.5 py-2 text-[0.95rem] font-medium text-cream/75 transition-colors hover:text-cream",
                    "after:absolute after:inset-x-4 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100",
                    isActive(item.href) && "text-cream after:scale-x-100",
                  )}
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <LanguageSwitcher tone="dark" className="hidden sm:flex" />
          <CartLink />
          <Link
            href="/discover"
            className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-gold px-4 py-2.5 text-sm font-semibold text-forest-900 shadow-sm transition-colors hover:bg-cream md:inline-flex"
          >
            <MoonStar className="size-4" aria-hidden /> {t("discover")}
          </Link>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full text-cream hover:bg-white/10 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? tc("close") : tc("menu")}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          </button>
        </div>
      </div>

      {/* Mobile sheet */}
      <div
        id="mobile-nav"
        hidden={!open}
        className="absolute inset-x-2 top-full z-40 mt-2 max-h-[calc(100dvh-6.5rem)] overflow-y-auto rounded-[1.75rem] border border-line bg-cream-50 p-5 shadow-2xl sm:inset-x-3 lg:hidden"
      >
        <Link href="/discover" className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-forest text-lg font-semibold text-cream">
          <MoonStar className="size-5 text-gold" aria-hidden /> {t("discover")}
        </Link>
        <nav aria-label="Mobile" className="mt-4">
          <ul className="grid gap-1">
            {MOBILE_PRIMARY.map((item, i) => (
              <li key={item.href} className="anim-rise" style={{ "--d": `${i * 45}ms` } as React.CSSProperties}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 items-center justify-between rounded-2xl px-4 font-serif text-2xl text-forest hover:bg-forest/5",
                    isActive(item.href) && "bg-forest/5",
                  )}
                >
                  {t(item.key)} <ArrowRight className="size-5 text-gold-700" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <div className="gold-rule my-4" />
          <ul className="grid grid-cols-2 gap-1">
            {MOBILE_SECONDARY.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn("flex min-h-11 items-center rounded-xl px-4 text-[0.97rem] font-medium text-charcoal hover:bg-forest/5", isActive(item.href) && "bg-forest/5 text-forest")}
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="gold-rule my-4" />
        <LanguageSwitcher />
      </div>
    </header>
  );
}
