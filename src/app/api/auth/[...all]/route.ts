import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth/auth";
import { clientIdentifier, rateLimit } from "@/lib/rate-limit";

// Resolve lazily so a missing auth configuration only affects this route.
export async function GET(request: Request) {
  return toNextJsHandler(auth()).GET(request);
}

/**
 * Sign-in attempts are limited in PostgreSQL, not only in Better Auth's
 * in-memory limiter: on serverless every instance has its own memory, so the
 * built-in limit alone can be bypassed by spreading attempts across instances.
 */
const SIGN_IN_LIMITS = {
  perIp: { limit: 10, windowSeconds: 15 * 60 },
  perAccount: { limit: 20, windowSeconds: 60 * 60 },
};

function tooMany(retryAfterSeconds: number) {
  return Response.json(
    { code: "TOO_MANY_REQUESTS", message: "Too many sign-in attempts. Try again later." },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds), "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const { pathname } = new URL(request.url);
  if (pathname.endsWith("/sign-in/email")) {
    const ip = clientIdentifier(request.headers);
    const byIp = await rateLimit("admin-login-ip", ip, SIGN_IN_LIMITS.perIp.limit, SIGN_IN_LIMITS.perIp.windowSeconds);
    if (!byIp.ok) return tooMany(byIp.retryAfterSeconds);

    const body = (await request.clone().json().catch(() => null)) as { email?: unknown } | null;
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase().slice(0, 200) : "";
    if (email) {
      const byAccount = await rateLimit("admin-login-acct", email, SIGN_IN_LIMITS.perAccount.limit, SIGN_IN_LIMITS.perAccount.windowSeconds);
      if (!byAccount.ok) return tooMany(byAccount.retryAfterSeconds);
    }

    const response = await toNextJsHandler(auth()).POST(request);
    if (!response.ok) {
      // Audit trail without secrets: never log the password or the full IP.
      console.warn(`[admin-login] failed sign-in status=${response.status} account=${email ? `${email.slice(0, 2)}***` : "none"}`);
    }
    return response;
  }
  return toNextJsHandler(auth()).POST(request);
}
