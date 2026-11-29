import * as React from "react";
import { Link } from "@/i18n/navigation";
import { nakshatras } from "@/data/nakshatras";
import { localDigits, pick } from "@/lib/utils";

/**
 * Two slow, opposite-direction rows of Nakshatra → tree chips. Compact way to
 * show all 27 without dumping their content. Pauses on hover/focus; static
 * (horizontally scrollable) for reduced-motion users. The duplicated half is
 * hidden from assistive tech and keyboard focus.
 */
export function NakshatraMarquee({ locale }: { locale: string }) {
  const rows = [nakshatras.slice(0, 14), nakshatras.slice(14)];
  return (
    <div className="relative space-y-3 overflow-x-auto [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)] motion-safe:overflow-hidden">
      {rows.map((row, r) => (
        <div key={r} className="flex w-max anim-marquee" style={{ "--duration": `${70 + r * 10}s`, animationDirection: r ? "reverse" : "normal" } as React.CSSProperties}>
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 gap-3 pr-3" aria-hidden={copy === 1 || undefined}>
              {row.map((n) => (
                <li key={n.slug}>
                  <Link
                    href={`/nakshatra/${n.slug}`}
                    tabIndex={copy === 1 ? -1 : undefined}
                    className="group flex items-center gap-3 rounded-full border border-line bg-white py-2 pl-2 pr-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-md"
                  >
                    <span className="flex size-10 items-center justify-center rounded-full bg-forest font-serif text-sm text-gold">{localDigits(n.number, locale)}</span>
                    <span className="leading-tight">
                      <span className="block font-semibold text-forest">{pick(n.name, locale)}</span>
                      <span className="block text-sm text-muted">{pick(n.tree, locale).split(/[,(]/)[0].trim()}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      ))}
    </div>
  );
}
