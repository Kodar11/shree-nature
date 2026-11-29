# Nakshatra calculator

Code: `src/lib/calculator/nakshatra.ts` · Tests: `tests/unit/calculator.test.ts` · UI: `src/components/calculator/*`.

## Library choice

| Option | Licence | Status | Decision |
|---|---|---|---|
| **astronomy-engine** 2.1.19 (Don Cross) | MIT | Stable, mature; last release Dec 2023 (feature-complete, no open correctness issues for Moon positions). Accuracy ±1 arcminute vs JPL. Pure JS, runs in the browser. | **Used** |
| Swiss Ephemeris (swisseph / sweph-wasm) | AGPL-3.0 or paid licence | Industry standard | Rejected — AGPL obligations / licence cost for a commercial site. |
| Third-party astrology APIs | Proprietary | — | Rejected — would send birth data off-device. |

## Method

1. Birth date + time interpreted as **IST (UTC+05:30, no DST)** — valid for births in India since 1947. Earlier births or births outside India are out of scope; the UI says so (outside-India births are blocked with a message; select Nakshatra manually instead).
2. Moon geocentric vector (`GeoMoon`) → J2000 mean ecliptic (`Rotation_EQJ_ECL`) → longitude λ_J2000.
3. **Lahiri (Chitrapaksha) ayanamsa**, defined as in Swiss Ephemeris `SE_SIDM_LAHIRI`: mean ayanamsa A₀ = 23.250182778° − 0.004658035° at JD 2435553.5 (1956-03-21 0h TT), propagated with IAU 2006 general precession p_A. Because precession enters both tropical longitude and ayanamsa:
   λ_sidereal = λ_J2000 − (A₀ − p_A(T₀)) = **λ_J2000 − 23.857056°**.
   The neglected ecliptic-plane rotation contributes well under 1″ for the Moon over the relevant decades (≈ 2 s of time).
4. Nakshatra = ⌊λ / 13°20′⌋ + 1; Pada = ⌊(λ mod 13°20′) / 3°20′⌋ + 1.
5. Geocentric positions are used, as in Panchangs; birthplace within India does not change the result.

## Unknown birth time / boundaries

- No time: scan the whole IST day hourly, bisect any change to ~1 s, and return either one Nakshatra (whole day) or both with IST time ranges. Never guess.
- With time: flag `nearBoundary` if the Nakshatra differs ±15 minutes from the given time.

## Validation

Independent reference: **Drik Panchang** day pages for Mumbai, checked 2026-11-29:

| Date | Drik Panchang | Ours | Δ |
|---|---|---|---|
| 2024-01-15 | Shatabhisha upto 08:07 | change at 08:07 (minute scan) | ≤ 1 min |
| 2024-01-16 | Purva Bhadrapada upto 06:10 | 06:10–06:11 | ≤ 1 min |
| 2026-11-29 | Pushya upto 10:59 | 10:59–11:00 | ≤ 1 min |

Two further dates (2000-01-01, 1990-08-15) could not be checked: Drik Panchang presented a CAPTCHA, which we did not attempt to bypass. **Recommended before launch:** check ~10 more dates (including pre-2000 births and dates near boundaries) against Drik Panchang or Date Panchang and add them to the test table.

Unit tests also cover: 27 equal divisions, boundary longitudes (0°, 13°20′, 360°), all 4 padas, Lahiri J2000 value (23.857°), IST conversion, invalid dates/times, near-boundary flag, unknown-time ambiguity, and the Nakshatra → tree mapping.

## Privacy

The module performs no I/O. Birth inputs live only in React component state (cleared after each family member's result), are never put in URLs, localStorage, analytics or requests. The astronomy library is loaded with a dynamic `import()` only when the form is submitted.
