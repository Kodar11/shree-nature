import "server-only";
import { createHash } from "node:crypto";
import { db } from "@/lib/db";

/**
 * Fixed-window rate limit stored in PostgreSQL (no extra infrastructure).
 * Keys are hashed so raw IP addresses are never stored.
 */
export async function rateLimit(
  scope: string,
  identifier: string,
  limit: number,
  windowSeconds: number,
): Promise<{ ok: boolean; retryAfterSeconds: number }> {
  const key = `${scope}:${createHash("sha256").update(identifier).digest("hex").slice(0, 32)}`;
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowSeconds * 1000);

  const row = await db().$transaction(async (tx) => {
    const existing = await tx.rateLimit.findUnique({ where: { key } });
    if (!existing || existing.resetAt <= now) {
      return tx.rateLimit.upsert({
        where: { key },
        create: { key, count: 1, resetAt },
        update: { count: 1, resetAt },
      });
    }
    return tx.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } });
  });

  const retryAfterSeconds = Math.max(0, Math.ceil((row.resetAt.getTime() - now.getTime()) / 1000));
  return { ok: row.count <= limit, retryAfterSeconds };
}

export function clientIdentifier(headers: Headers): string {
  // On Vercel, x-forwarded-for's first entry is the client IP.
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
}
