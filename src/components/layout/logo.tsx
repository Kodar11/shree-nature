import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The supplied Shree Nature emblem — used as-is, never redrawn.
 * Site UI uses the name-less mark (`logo-mark-*`, cut from
 * `shree_nature_logo_no_name.png` with a transparent circle) so the
 * "Shree Nature" text beside it isn't duplicated inside the emblem.
 */
export function Logo({ size = 48, className, priority }: { size?: number; className?: string; priority?: boolean }) {
  return (
    <Image
      src={size > 160 ? "/brand/logo-mark-512.png" : "/brand/logo-mark-192.png"}
      alt="Shree Nature"
      width={size}
      height={size}
      priority={priority}
      className={cn("rounded-full", className)}
    />
  );
}
