import Image from "next/image";
import { cn } from "@/lib/utils";

/** The supplied Shree Nature emblem — used as-is, never redrawn. */
export function Logo({ size = 48, className, priority }: { size?: number; className?: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/logo-192.png"
      alt="Shree Nature"
      width={size}
      height={size}
      priority={priority}
      className={cn("rounded-full", className)}
    />
  );
}
