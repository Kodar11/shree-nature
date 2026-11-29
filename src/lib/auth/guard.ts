import "server-only";
import { headers } from "next/headers";
import { auth } from "./auth";
import { adminAllowlist } from "@/lib/env.server";

export interface AdminSession {
  userId: string;
  email: string;
  name: string;
}

/**
 * Server-side authorisation for every admin page, action and API route.
 * Returns null unless there is a valid session AND the email is allowlisted.
 */
export async function getAdminSession(requestHeaders?: Headers): Promise<AdminSession | null> {
  // Read request headers BEFORE touching configuration so prerendering defers
  // this to request time instead of evaluating auth at build time.
  const h = requestHeaders ?? (await headers());
  const session = await auth().api.getSession({ headers: h });
  if (!session) return null;
  const email = session.user.email.toLowerCase();
  if (!adminAllowlist().includes(email)) return null;
  return { userId: session.user.id, email, name: session.user.name };
}

export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
  }
}

export async function requireAdmin(requestHeaders?: Headers): Promise<AdminSession> {
  const session = await getAdminSession(requestHeaders);
  if (!session) throw new UnauthorizedError();
  return session;
}
