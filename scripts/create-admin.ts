/**
 * Provision (or reset the password of) an admin user.
 *
 *   npm run admin:create -- owner@example.com "Owner Name"
 *
 * The password is read from the ADMIN_PASSWORD environment variable or, if
 * unset, prompted for on the terminal. The email MUST be listed in
 * ADMIN_EMAILS. There is no public sign-up; this is the only way to create
 * an admin. Uses Better Auth's own password hashing (scrypt).
 */
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { hashPassword } from "better-auth/crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

async function readPassword(): Promise<string> {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  const prompt = "Password (min 12 chars, hidden): ";
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  // Don't echo the password (or shoulder-surfable asterisks) to the terminal.
  const out = rl as unknown as { _writeToOutput?: (s: string) => void };
  out._writeToOutput = (s: string) => {
    if (s.startsWith(prompt) || s === "\r\n" || s === "\n") process.stdout.write(s.startsWith(prompt) ? prompt : s);
  };
  const pw = await rl.question(prompt);
  rl.close();
  process.stdout.write("\n");
  return pw;
}

async function main() {
  const [emailArg, ...nameParts] = process.argv.slice(2);
  const email = emailArg?.trim().toLowerCase();
  const name = nameParts.join(" ").trim() || "Admin";
  if (!email) throw new Error('Usage: npm run admin:create -- <email> "<name>"');

  const allowlist = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (!allowlist.includes(email)) throw new Error(`${email} is not in ADMIN_EMAILS — add it there first.`);
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

  const password = await readPassword();
  if (password.length < 12) throw new Error("Password must be at least 12 characters");

  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL }) });
  const hash = await hashPassword(password);

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    await db.account.updateMany({ where: { userId: existing.id, providerId: "credential" }, data: { password: hash } });
    await db.session.deleteMany({ where: { userId: existing.id } });
    console.log(`Password reset for ${email}; existing sessions revoked.`);
  } else {
    const id = randomUUID();
    await db.$transaction([
      db.user.create({ data: { id, email, name, emailVerified: true } }),
      db.account.create({ data: { id: randomUUID(), userId: id, accountId: id, providerId: "credential", password: hash } }),
    ]);
    console.log(`Admin created: ${email}`);
  }
  await db.$disconnect();
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
