import "server-only";
import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import { ConfigurationError } from "@/lib/env.server";
import { UnauthorizedError } from "@/lib/auth/guard";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function errorResponse(error: unknown) {
  // Never swallow Next.js control-flow errors (dynamic bailout, redirect, notFound).
  unstable_rethrow(error);
  if (error instanceof ZodError) {
    return json({ error: "validation_error", issues: error.issues.map((i) => ({ path: i.path, message: i.message })) }, 400);
  }
  if (error instanceof UnauthorizedError) return json({ error: "unauthorized" }, 401);
  if (error instanceof ConfigurationError) {
    // Name the missing variables in server logs only.
    console.error("[config]", error.message);
    return json({ error: "service_not_configured" }, 503);
  }
  console.error("[api]", error instanceof Error ? error.message : "unknown error");
  return json({ error: "internal_error" }, 500);
}

/**
 * CSRF defence for cookie-authenticated or state-changing JSON endpoints:
 * the Origin header (sent by all modern browsers on POST) must match our host.
 */
export function assertSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
