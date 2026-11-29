import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { locale as rootLocale } from "next/root-params";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false, nocache: true },
};

/** The admin panel is English-only and never indexed. */
export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  if ((await rootLocale()) !== "en") redirect("/admin");
  return <div className="min-h-dvh bg-cream-50">{children}</div>;
}
