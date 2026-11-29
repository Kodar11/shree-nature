"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Menu, ShoppingBag, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useCart } from "@/components/cart/cart-provider";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/discover", key: "discover" },
  { href: "/nakshatra", key: "trees" },
  { href: "/products/complete-nakshatra-tree-kit", key: "kit" },
  { href: "/family-order", key: "family" },
  { href: "/journal", key: "journal" },
  { href: "/about", key: "about" },
] as const;

function CartLink() {
  const { totalKits, hydrated } = useCart();
  const t = useTranslations("nav");
  return (
    <Link
      href="/cart"
      className="relative inline-flex size-11 items-center justify-center rounded-full text-forest hover:bg-forest/5"
      aria-label={t("cartCount", { count: hydrated ? totalKits : 0 })}
    >
      <ShoppingBag className="size-5" aria-hidden />
      {hydrated && totalKits > 0 ? (
        <span className="absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-gold px-1 text-xs font-bold text-forest-900">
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

  // Close the mobile menu on navigation.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- reset UI state when the route changes
  React.useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => pathname !== null && (pathname === href || pathname.startsWith(`${href}/`));

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-cream/90 backdrop-blur supports-[backdrop-filter]:bg-cream/80">
      <div className="container-page flex h-16 items-center gap-3 sm:h-[4.5rem]">
        <Link href="/" className="flex items-center gap-2.5 rounded-full" aria-label="Shree Nature — home">
          <Logo size={44} priority />
          <span className="hidden font-serif text-lg font-semibold text-forest sm:inline sm:text-xl">Shree Nature</span>
        </Link>

        <nav aria-label="Main" className="ml-6 hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3 py-2 text-[0.95rem] font-medium text-charcoal hover:bg-forest/5 hover:text-forest",
                    isActive(item.href) && "bg-forest/5 text-forest",
                  )}
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <LanguageSwitcher />
          <CartLink />
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full text-forest hover:bg-forest/5 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? tc("close") : tc("menu")}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          </button>
        </div>
      </div>

      <div id="mobile-nav" hidden={!open} className="border-t border-line/70 bg-cream lg:hidden">
        <nav aria-label="Mobile" className="container-page py-3">
          <ul className="grid gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 items-center rounded-xl px-3 text-lg font-medium text-charcoal hover:bg-forest/5",
                    isActive(item.href) && "bg-forest/5 text-forest",
                  )}
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
