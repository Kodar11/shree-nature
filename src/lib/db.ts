import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { databaseEnv } from "./env.server";

/**
 * Prisma 7 client over the PostgreSQL driver adapter.
 *
 * DATABASE_URL should be Supabase's *transaction pooler* URL (port 6543).
 * Transaction-mode pooling does not support prepared statements across
 * connections; node-postgres only prepares *named* statements, which the
 * Prisma adapter does not use, so this is safe. Migrations use DIRECT_URL
 * (see prisma.config.ts).
 */
function createClient() {
  const { DATABASE_URL } = databaseEnv();
  const adapter = new PrismaPg({ connectionString: DATABASE_URL, max: 5 });
  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as unknown as { __prisma?: ReturnType<typeof createClient> };

/** Lazily created so pages that never touch the DB don't require DATABASE_URL. */
export function db() {
  if (!globalForPrisma.__prisma) globalForPrisma.__prisma = createClient();
  return globalForPrisma.__prisma;
}

export type Db = ReturnType<typeof db>;
