/**
 * Birth-Nakshatra calculation (runs entirely in the browser).
 *
 * Method
 * ------
 * 1. Birth date/time is interpreted in IST (Asia/Kolkata, UTC+05:30, no DST)
 *    and converted to UTC.
 * 2. The Moon's geocentric position is computed with astronomy-engine
 *    (MIT licence; VSOP87/ELP-based, documented accuracy better than
 *    1 arcminute) and rotated into the J2000 mean ecliptic.
 * 3. Sidereal longitude uses the Lahiri (Chitrapaksha) ayanamsa, defined as
 *    in Swiss Ephemeris SE_SIDM_LAHIRI: mean ayanamsa 23.245524743° at
 *    JD 2435553.5 (1956-03-21 00:00 TT), propagated with IAU 2006 general
 *    precession. Because precession enters both the tropical longitude and
 *    the ayanamsa, the sidereal longitude reduces to
 *        λ_sidereal = λ_J2000 − (A₀ − p_A(T₀)) = λ_J2000 − 23.857056°
 *    (ignoring the tiny ecliptic-plane rotation, < 1″ over the period of
 *    interest — see docs/calculator.md).
 * 4. Nakshatra = floor(λ / 13°20′); pada = floor((λ mod 13°20′) / 3°20′) + 1.
 *
 * Place of birth does not change the geocentric Moon longitude, so it is only
 * used to confirm the IST timezone. Nothing in this module performs I/O.
 */
import { GeoMoon, MakeTime, RotateVector, Rotation_EQJ_ECL, SphereFromVector } from "astronomy-engine";

export const NAKSHATRA_SPAN = 360 / 27; // 13°20′
export const PADA_SPAN = NAKSHATRA_SPAN / 4; // 3°20′

/** Lahiri (Chitrapaksha) ayanamsa at the reference epoch, mean (no nutation). */
export const LAHIRI_AYANAMSA_T0 = 23.250182778 - 0.004658035;
export const LAHIRI_EPOCH_JD = 2435553.5;
const J2000_JD = 2451545.0;

/** IAU 2006 general precession in longitude, arcseconds (Capitaine et al. 2003). */
export function generalPrecessionArcsec(julianCenturiesTT: number): number {
  const t = julianCenturiesTT;
  return (
    5028.796195 * t +
    1.1054348 * t ** 2 +
    0.00007964 * t ** 3 -
    0.000023857 * t ** 4 -
    0.0000000383 * t ** 5
  );
}

/** Lahiri ayanamsa referred to the J2000 mean ecliptic/equinox (constant). */
export const LAHIRI_AYANAMSA_J2000 =
  LAHIRI_AYANAMSA_T0 - generalPrecessionArcsec((LAHIRI_EPOCH_JD - J2000_JD) / 36525) / 3600;

const IST_OFFSET_MINUTES = 330;

export interface BirthInput {
  /** YYYY-MM-DD (Gregorian) */
  date: string;
  /** HH:mm, 24-hour, IST. Omit when unknown. */
  time?: string;
}

export function parseDate(date: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const probe = new Date(Date.UTC(y, m - 1, d));
  if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) return null;
  return { y, m, d };
}

export function parseTime(time: string): { h: number; min: number } | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return null;
  const h = Number(match[1]);
  const min = Number(match[2]);
  if (h > 23 || min > 59) return null;
  return { h, min };
}

/** Convert an IST wall-clock moment to a UTC Date. */
export function istToUtc(date: string, time: string): Date {
  const d = parseDate(date);
  const t = parseTime(time);
  if (!d || !t) throw new Error("Invalid date or time");
  const utcMs = Date.UTC(d.y, d.m - 1, d.d, t.h, t.min) - IST_OFFSET_MINUTES * 60_000;
  return new Date(utcMs);
}

/** Format a UTC Date as IST "HH:mm". */
export function formatIstTime(utc: Date): string {
  const ist = new Date(utc.getTime() + IST_OFFSET_MINUTES * 60_000);
  return `${String(ist.getUTCHours()).padStart(2, "0")}:${String(ist.getUTCMinutes()).padStart(2, "0")}`;
}

function normalizeDegrees(value: number): number {
  const r = value % 360;
  return r < 0 ? r + 360 : r;
}

/** Tropical geocentric ecliptic longitude of the Moon, J2000 mean ecliptic, degrees. */
export function moonLongitudeJ2000(utc: Date): number {
  const time = MakeTime(utc);
  const eqj = GeoMoon(time);
  const ecl = RotateVector(Rotation_EQJ_ECL(), eqj);
  return normalizeDegrees(SphereFromVector(ecl).lon);
}

/** Sidereal (Lahiri) longitude of the Moon, degrees in [0, 360). */
export function moonSiderealLongitude(utc: Date): number {
  return normalizeDegrees(moonLongitudeJ2000(utc) - LAHIRI_AYANAMSA_J2000);
}

export interface NakshatraPosition {
  /** 1..27 */
  number: number;
  /** 1..4 */
  pada: number;
  siderealLongitude: number;
  /** Degrees of lunar longitude to the nearest Nakshatra boundary. */
  degreesToBoundary: number;
}

export function nakshatraFromLongitude(siderealLongitude: number): NakshatraPosition {
  const lon = normalizeDegrees(siderealLongitude);
  const index = Math.min(26, Math.floor(lon / NAKSHATRA_SPAN));
  const within = lon - index * NAKSHATRA_SPAN;
  const pada = Math.min(4, Math.floor(within / PADA_SPAN) + 1);
  return {
    number: index + 1,
    pada,
    siderealLongitude: lon,
    degreesToBoundary: Math.min(within, NAKSHATRA_SPAN - within),
  };
}

export function nakshatraAt(utc: Date): NakshatraPosition {
  return nakshatraFromLongitude(moonSiderealLongitude(utc));
}

/**
 * Find the instant (to ~1 s) where the Nakshatra changes between `start`
 * and `end`, assuming exactly one change in the interval.
 */
export function findTransition(start: Date, end: Date): Date {
  const startNumber = nakshatraAt(start).number;
  let lo = start.getTime();
  let hi = end.getTime();
  while (hi - lo > 1000) {
    const mid = Math.floor((lo + hi) / 2);
    if (nakshatraAt(new Date(mid)).number === startNumber) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

/** The Moon moves ~0.5°/hour; a 15-minute window ≈ 0.14°. */
export const BOUNDARY_WARNING_MINUTES = 15;

export type CalculationResult =
  | {
      kind: "exact";
      number: number;
      pada: number;
      siderealLongitude: number;
      /** True when birth time is within BOUNDARY_WARNING_MINUTES of a change. */
      nearBoundary: boolean;
    }
  | {
      /** Birth time unknown and the whole day falls in one Nakshatra. */
      kind: "whole-day";
      number: number;
    }
  | {
      /** Birth time unknown and the Nakshatra changes during the day. */
      kind: "ambiguous";
      options: { number: number; fromIst: string; toIst: string }[];
    };

export function calculateNakshatra(input: BirthInput): CalculationResult {
  if (!parseDate(input.date)) throw new Error("Invalid date");

  if (input.time) {
    if (!parseTime(input.time)) throw new Error("Invalid time");
    const utc = istToUtc(input.date, input.time);
    const pos = nakshatraAt(utc);
    const window = BOUNDARY_WARNING_MINUTES * 60_000;
    const before = nakshatraAt(new Date(utc.getTime() - window)).number;
    const after = nakshatraAt(new Date(utc.getTime() + window)).number;
    return {
      kind: "exact",
      number: pos.number,
      pada: pos.pada,
      siderealLongitude: pos.siderealLongitude,
      nearBoundary: before !== pos.number || after !== pos.number,
    };
  }

  // Unknown birth time: scan the IST day hour by hour. The Moon spends
  // ~24 h or more in each Nakshatra, so at most two can occur in a day.
  const dayStart = istToUtc(input.date, "00:00");
  const dayEnd = new Date(dayStart.getTime() + 24 * 3_600_000 - 60_000); // 23:59 IST
  const segments: { number: number; from: Date; to: Date }[] = [];
  let cursor = dayStart;
  let current = nakshatraAt(dayStart).number;
  for (let h = 1; h <= 24; h++) {
    const next = h === 24 ? dayEnd : new Date(dayStart.getTime() + h * 3_600_000);
    const n = nakshatraAt(next).number;
    if (n !== current) {
      const change = findTransition(new Date(next.getTime() - 3_600_000), next);
      segments.push({ number: current, from: cursor, to: change });
      cursor = change;
      current = n;
    }
  }
  segments.push({ number: current, from: cursor, to: dayEnd });

  if (segments.length === 1) return { kind: "whole-day", number: segments[0].number };
  return {
    kind: "ambiguous",
    options: segments.map((s) => ({
      number: s.number,
      fromIst: formatIstTime(s.from),
      toIst: formatIstTime(s.to),
    })),
  };
}
