import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/content/faq";
import { pick } from "@/lib/utils";

/** Native <details> accordion — accessible, no JavaScript required. */
export function FaqList({ items, locale }: { items: FaqItem[]; locale: string }) {
  return (
    <div className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-white">
      {items.map((item) => (
        <details key={item.id} id={item.id} className="group px-5 py-1 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold text-forest">
            {pick(item.q, locale)}
            <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <p className="pb-4 text-charcoal/90">{pick(item.a, locale)}</p>
        </details>
      ))}
    </div>
  );
}
