import { Suspense } from "react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { LayoutDashboard, MessageSquare, Package } from "lucide-react";
import { requireAdminPage } from "@/lib/auth/page-guard";
import { ConfigurationError } from "@/lib/env.server";
import { Logo } from "@/components/layout/logo";
import { SignOutButton } from "@/components/admin/sign-out-button";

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

  const nav = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/orders", label: "Orders", icon: Package },
    { href: "/admin/inquiries", label: "Inquiries", icon: MessageSquare },
  ];
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-forest text-cream">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-3">
          <Link href="/admin" className="flex items-center gap-2 font-serif text-lg text-cream">
            <Logo size={36} /> Admin
          </Link>
          <nav aria-label="Admin" className="flex gap-1">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm hover:bg-white/10">
                <n.icon className="size-4" aria-hidden /> {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-cream/80 sm:inline">{admin.email}</span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">{children}</main>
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
