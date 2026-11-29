import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/lib/db";
import { adminAllowlist, authEnv } from "@/lib/env.server";

function createAuth() {
  const env = authEnv();
  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    database: prismaAdapter(db(), { provider: "postgresql" }),
    emailAndPassword: {
      enabled: true,
      // No public admin registration. Admins are provisioned with
      // `npm run admin:create` (scripts/create-admin.ts).
      disableSignUp: true,
      minPasswordLength: 12,
    },
    session: {
      expiresIn: 60 * 60 * 8, // 8 hours
      updateAge: 60 * 60, // refresh at most hourly
    },
    advanced: {
      useSecureCookies: process.env.NODE_ENV === "production",
    },
    rateLimit: { enabled: true, window: 60, max: 10 },
    databaseHooks: {
      user: {
        create: {
          // Defence in depth: even a provisioning mistake can't create a
          // non-allowlisted user.
          before: async (user) => {
            if (!adminAllowlist().includes(user.email.toLowerCase())) return false;
            return { data: user };
          },
        },
      },
    },
    plugins: [nextCookies()],
  });
}

type Auth = ReturnType<typeof createAuth>;
const globalForAuth = globalThis as unknown as { __auth?: Auth };

export function auth(): Auth {
  if (!globalForAuth.__auth) globalForAuth.__auth = createAuth();
  return globalForAuth.__auth;
}
