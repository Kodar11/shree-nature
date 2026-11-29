"use client";

import { useLocale, useTranslations } from "next-intl";
import { Languages } from "lucide-react";
import * as React from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type SwitcherProps = { className?: string; tone?: "light" | "dark" };

function LanguageSwitcherWithPath(props: SwitcherProps) {
  return <LanguageSwitcherView {...props} pathname={usePathname()} />;
}

/** Visible two-option switch. Keeps the visitor on the same page. */
export function LanguageSwitcher(props: SwitcherProps) {
  // usePathname is request data on dynamic routes; the fallback links to the homepage.
  return (
    <React.Suspense fallback={<LanguageSwitcherView {...props} pathname="/" />}>
      <LanguageSwitcherWithPath {...props} />
    </React.Suspense>
  );
}

function LanguageSwitcherView({ className, tone = "light", pathname }: SwitcherProps & { pathname: string }) {
  const locale = useLocale();
  const t = useTranslations("common");
  const options = [
    { locale: "en", label: "English", short: "EN" },
    { locale: "mr", label: "मराठी", short: "मरा" },
  ] as const;

  return (
    <nav aria-label={t("language")} className={cn("flex items-center gap-1", className)}>
      <Languages aria-hidden className={cn("size-4", tone === "dark" ? "text-cream/70" : "text-forest/70")} />
      <div className={cn("flex rounded-full p-0.5", tone === "dark" ? "bg-white/10" : "bg-forest/5")}>
        {options.map((o) => {
          const active = o.locale === locale;
          return (
            <Link
              key={o.locale}
              href={pathname}
              locale={o.locale}
              hrefLang={o.locale}
              aria-label={o.label}
              lang={o.locale}
              aria-current={active ? "true" : undefined}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-semibold transition-colors",
                active
                  ? tone === "dark" ? "bg-cream text-forest" : "bg-forest text-cream"
                  : tone === "dark" ? "text-cream hover:bg-white/10" : "text-forest hover:bg-forest/10",
              )}
            >
              <span className="hidden sm:inline">{o.label}</span>
              <span className="sm:hidden">{o.short}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
