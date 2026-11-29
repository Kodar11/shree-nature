"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth/client";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="flex items-center gap-1.5 rounded-full border border-white/25 px-3 py-1.5 text-cream/90 hover:bg-white/10"
      onClick={async () => {
        await authClient.signOut();
        router.replace("/admin/login");
        router.refresh();
      }}
    >
      <LogOut className="size-4" aria-hidden /> Sign out
    </button>
  );
}
