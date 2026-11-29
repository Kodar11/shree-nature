import "server-only";
import { INDIAN_STATES } from "@/lib/validation/checkout";

export interface PinLookup {
  state: (typeof INDIAN_STATES)[number] | null;
  district: string | null;
  city: string | null;
  /** Post-office / area names for this PIN — suggestions for "Area / locality". */
  places: string[];
}

interface PostOffice {
  Name?: string;
  District?: string;
  Block?: string;
  State?: string;
}

const cache = new Map<string, { at: number; value: PinLookup | null }>();
const TTL_MS = 24 * 60 * 60 * 1000;

const normalise = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z]/g, "");
const STATE_BY_KEY = new Map(INDIAN_STATES.map((s) => [normalise(s), s]));
// India Post spellings that differ from ours.
const STATE_ALIASES: Record<string, (typeof INDIAN_STATES)[number]> = {
  dadraandnagarhaveli: "Dadra and Nagar Haveli and Daman and Diu",
  damananddiu: "Dadra and Nagar Haveli and Daman and Diu",
  pondicherry: "Puducherry",
  orissa: "Odisha",
  nctofdelhi: "Delhi",
  newdelhi: "Delhi",
  chattisgarh: "Chhattisgarh",
};

function matchState(raw?: string) {
  if (!raw) return null;
  const key = normalise(raw);
  return STATE_BY_KEY.get(key) ?? STATE_ALIASES[key] ?? null;
}

const clean = (s?: string) => (s && s.trim() && s.trim().toUpperCase() !== "NA" ? s.trim() : null);

/**
 * Looks up an Indian PIN code via India Post's public directory
 * (api.postalpincode.in). Only the PIN is sent — never other customer data.
 * Returns null if the PIN is unknown; throws if the service is unreachable.
 */
export async function lookupPinCode(pin: string): Promise<PinLookup | null> {
  const hit = cache.get(pin);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;

  const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: AbortSignal.timeout(6000), cache: "no-store" });
  if (!res.ok) throw new Error(`PIN service responded ${res.status}`);
  const body = (await res.json()) as { Status?: string; PostOffice?: PostOffice[] | null }[];
  const offices = body?.[0]?.Status === "Success" ? (body[0].PostOffice ?? []) : [];

  let value: PinLookup | null = null;
  if (offices.length) {
    const first = offices[0];
    const district = clean(first.District);
    const block = clean(first.Block);
    const places = [...new Set(offices.map((o) => clean(o.Name)?.replace(/\s*\([^)]*\)\s*$/, "")).filter((n): n is string => Boolean(n)))].sort();
    value = {
      state: matchState(first.State),
      district,
      // Block is usually the town/taluka; fall back to the district (e.g. Mumbai).
      city: block ?? district,
      places,
    };
  }
  cache.set(pin, { at: Date.now(), value });
  if (cache.size > 2000) cache.delete(cache.keys().next().value!);
  return value;
}
