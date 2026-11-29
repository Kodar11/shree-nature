"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Check, Copy, LayoutDashboard, MessageSquare, Package } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true, keepsMode: true },
  { href: "/admin/orders", label: "Orders", icon: Package, exact: false, keepsMode: true },
  { href: "/admin/inquiries", label: "Inquiries", icon: MessageSquare, exact: false, keepsMode: false },
] as const;

/** Top navigation. Keeps the Test/Live choice when moving between Overview and Orders. */
export function AdminNav({ openInquiries }: { openInquiries: number }) {
  const pathname = usePathname();
  const mode = useSearchParams().get("mode") === "LIVE" ? "LIVE" : null;
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto">
      {NAV.map((n) => {
        const active = n.exact ? pathname === n.href : pathname.startsWith(n.href);
        const href = n.keepsMode && mode ? `${n.href}?mode=${mode}` : n.href;
        return (
          <Link
            key={n.href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
              active ? "bg-cream text-forest" : "text-cream/85 hover:bg-white/10 hover:text-cream",
            )}
          >
            <n.icon className="size-4" aria-hidden />
            {n.label}
            {n.href === "/admin/inquiries" && openInquiries > 0 ? (
              <span className={cn("rounded-full px-1.5 text-xs font-semibold tabular-nums", active ? "bg-gold-100 text-gold-700" : "bg-gold text-forest-900")}>
                {openInquiries}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

/** Small copy-to-clipboard button for addresses, phone numbers and order numbers. */
export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard unavailable — nothing to do */
        }
      }}
      className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs font-semibold text-forest hover:border-forest/40"
    >
      {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      {copied ? "Copied" : label}
    </button>
  );
}
