import { Suspense } from "react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { requireAdminPage } from "@/lib/auth/page-guard";
import { ConfigurationError } from "@/lib/env.server";
import { db } from "@/lib/db";
import { Logo } from "@/components/layout/logo";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { AdminNav } from "@/components/admin/client";

async function Guarded({ children }: { children: React.ReactNode }) {
  let admin;
  try {
    admin = await requireAdminPage();
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ConfigurationError) {
      return (
        <div className="mx-auto max-w-xl p-10">
          <h1 className="text-2xl">Admin is not configured</h1>
          <p className="mt-3 text-muted">
            Set the database and authentication environment variables (DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL,
            ADMIN_EMAILS) and provision an admin with <code>npm run admin:create</code>. See docs/deployment-checklist.md.
          </p>
        </div>
      );
    }
    throw error;
  }

  const openInquiries = await db().contactInquiry.count({ where: { status: "OPEN" } });

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 bg-forest text-cream shadow-[0_1px_0_rgb(0_0_0/0.1)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2.5">
          <Link href="/admin" className="flex items-center gap-2.5 text-cream">
            <Logo size={34} />
            <span className="font-serif text-lg leading-none">Shree Nature <span className="text-cream/60">Admin</span></span>
          </Link>
          <div className="order-3 w-full sm:order-none sm:w-auto">
            <AdminNav openInquiries={openInquiries} />
          </div>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden max-w-56 truncate text-cream/70 md:inline" title={admin.email}>{admin.email}</span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-8">{children}</main>
    </div>
  );
}

export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-10 text-muted">Checking session…</p>}>
      <Guarded>{children}</Guarded>
    </Suspense>
  );
}
