"use client";

import * as React from "react";
import { useRouter } from "@/i18n/navigation";

/** While a payment is pending, re-fetch the server state a few times. */
export function AutoRefresh({ intervalMs = 4000, maxTimes = 15 }: { intervalMs?: number; maxTimes?: number }) {
  const router = useRouter();
  React.useEffect(() => {
    let count = 0;
    const id = window.setInterval(() => {
      count++;
      router.refresh();
      if (count >= maxTimes) window.clearInterval(id);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [router, intervalMs, maxTimes]);
  return null;
}
