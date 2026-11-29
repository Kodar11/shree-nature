import "server-only";
import { z } from "zod";

/**
 * Server-only environment. Validated lazily per group so the public site
 * still builds and renders when (for example) Razorpay keys are not yet set —
 * the affected feature then fails loudly with a clear configuration error
 * instead of silently faking success.
 */

export class ConfigurationError extends Error {
  constructor(public readonly missing: string[]) {
    super(`Missing or invalid server configuration: ${missing.join(", ")}`);
  }
}

function read<T extends z.ZodRawShape>(shape: T): z.infer<z.ZodObject<T>> {
  const result = z.object(shape).safeParse(process.env);
  if (!result.success) {
    throw new ConfigurationError(result.error.issues.map((i) => String(i.path[0])));
  }
  return result.data;
}

export function databaseEnv() {
  return read({ DATABASE_URL: z.string().url() });
}

export function authEnv() {
  return read({
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.string().url(),
    /** Comma-separated allowlist. Only these emails can ever be admins. */
    ADMIN_EMAILS: z.string().min(3),
  });
}

export function adminAllowlist(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export type PaymentModeName = "test" | "live";

/**
 * Payment configuration with live mode hard-gated. Live payments require ALL of:
 * PAYMENT_MODE=live, LIVE_PAYMENTS_APPROVED=true, NEXT_PUBLIC_DEMO_MODE=false,
 * and `rzp_live_` keys. Anything else → test mode; mismatched keys → error.
 */
export function paymentEnv(): {
  mode: PaymentModeName;
  keyId: string;
  keySecret: string;
} {
  const env = read({
    NEXT_PUBLIC_RAZORPAY_KEY_ID: z.string().min(8),
    RAZORPAY_KEY_SECRET: z.string().min(8),
    PAYMENT_MODE: z.enum(["test", "live"]).default("test"),
  });
  const wantsLive =
    env.PAYMENT_MODE === "live" &&
    process.env.LIVE_PAYMENTS_APPROVED === "true" &&
    process.env.NEXT_PUBLIC_DEMO_MODE === "false";
  const mode: PaymentModeName = wantsLive ? "live" : "test";
  const expectedPrefix = mode === "live" ? "rzp_live_" : "rzp_test_";
  if (!env.NEXT_PUBLIC_RAZORPAY_KEY_ID.startsWith(expectedPrefix)) {
    throw new ConfigurationError([`NEXT_PUBLIC_RAZORPAY_KEY_ID (expected ${expectedPrefix}… for ${mode} mode)`]);
  }
  return { mode, keyId: env.NEXT_PUBLIC_RAZORPAY_KEY_ID, keySecret: env.RAZORPAY_KEY_SECRET };
}

export function webhookEnv() {
  return read({ RAZORPAY_WEBHOOK_SECRET: z.string().min(8) });
}

export function emailEnv() {
  return read({
    RESEND_API_KEY: z.string().min(8),
    /** e.g. "Shree Nature <orders@your-verified-domain>" */
    EMAIL_FROM: z.string().min(3),
    /** Where contact-form notifications go. */
    EMAIL_ADMIN_NOTIFY: z.string().email().optional(),
  });
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}
