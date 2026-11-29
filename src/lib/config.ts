/**
 * Public, non-secret site configuration.
 *
 * Everything here may be read by client components. Secrets live in
 * `src/lib/env.server.ts` and must never be imported from client code.
 */

function flag(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value === "") return fallback;
  return value === "true" || value === "1";
}

export const siteConfig = {
  name: "Shree Nature",
  /** Canonical origin, e.g. https://example.com — set per deployment. No trailing slash. */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /**
   * Demo mode: sample products, test payments, prominent banner.
   * Defaults to ON — switching it off is an explicit owner decision.
   */
  demoMode: flag(process.env.NEXT_PUBLIC_DEMO_MODE, true),
  /** Search-engine indexing. Defaults to OFF so demo/staging deploys stay private. */
  allowIndexing: flag(process.env.NEXT_PUBLIC_ALLOW_INDEXING, false),
  /** Support contact — TODO(owner): confirm. `null` renders a visible placeholder. */
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || null,
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || null,
  /** Razorpay key id is public by design (it is sent to Checkout.js). */
  razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null,
} as const;

/**
 * Business identity — every field is an owner input. Do not fill these in
 * with guesses; the legal pages render a visible TODO when a value is null.
 */
export const businessIdentity = {
  legalName: process.env.NEXT_PUBLIC_BUSINESS_LEGAL_NAME || null,
  address: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS || null,
  gstin: process.env.NEXT_PUBLIC_BUSINESS_GSTIN || null,
  grievanceOfficer: process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER || null,
  grievanceEmail: process.env.NEXT_PUBLIC_GRIEVANCE_EMAIL || null,
} as const;

export const SUPPORTED_COUNTRY = "IN" as const;
export const SUPPORTED_TIMEZONE = "Asia/Kolkata" as const;
