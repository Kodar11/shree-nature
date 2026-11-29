import "dotenv/config";
import { defineConfig } from "prisma/config";

/**
 * Prisma CLI configuration (migrations, introspection, generate).
 *
 * Migrations use DIRECT_URL — Supabase's direct (or session-mode, port 5432)
 * connection. The app itself connects at runtime through the transaction
 * pooler (DATABASE_URL, port 6543) via @prisma/adapter-pg; see src/lib/db.ts.
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
