import "server-only";
import { redirect } from "next/navigation";
import { getAdminSession, type AdminSession } from "./guard";

/** For admin Server Components: redirect to login unless an allowlisted admin. */
export async function requireAdminPage(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
