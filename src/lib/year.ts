import { cacheLife } from "next/cache";

/** Current year, cached so it can be part of the static shell. */
export async function currentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
