import * as React from "react";
import { businessIdentity, siteConfig } from "@/lib/config";

/**
 * Renders policy text, replacing {{OWNER:key}} tokens with configured owner
 * values, or with a clearly visible placeholder when the owner hasn't
 * supplied the value yet. Nothing is ever invented.
 */
const VALUES: Record<string, string | null> = {
  ownerName: businessIdentity.ownerName,
  legalName: businessIdentity.legalName,
  address: businessIdentity.address,
  gstin: businessIdentity.gstin,
  grievanceOfficer: businessIdentity.grievanceOfficer,
  grievanceEmail: businessIdentity.grievanceEmail,
  supportEmail: siteConfig.supportEmail,
  supportPhone: siteConfig.supportPhone,
};

export function OwnerText({ text }: { text: string }) {
  const parts = text.split(/(\{\{OWNER:[a-zA-Z]+\}\})/g);
  return (
    <>
      {parts.map((part, i) => {
        const m = /^\{\{OWNER:([a-zA-Z]+)\}\}$/.exec(part);
        if (!m) return <React.Fragment key={i}>{part}</React.Fragment>;
        const value = VALUES[m[1]];
        if (value) return <React.Fragment key={i}>{value}</React.Fragment>;
        return (
          <mark key={i} className="rounded bg-gold-100 px-1.5 py-0.5 text-sm font-semibold text-gold-700" data-owner-todo={m[1]}>
            [TODO owner: {m[1]}]
          </mark>
        );
      })}
    </>
  );
}
