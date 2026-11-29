import { describe, expect, it } from "vitest";
import {
  LAHIRI_AYANAMSA_J2000,
  NAKSHATRA_SPAN,
  calculateNakshatra,
  findTransition,
  formatIstTime,
  istToUtc,
  nakshatraAt,
  nakshatraFromLongitude,
} from "@/lib/calculator/nakshatra";
import { getNakshatraByNumber, nakshatras } from "@/data/nakshatras";

describe("27 equal divisions", () => {
  it("each Nakshatra spans 13°20′", () => {
    expect(NAKSHATRA_SPAN).toBeCloseTo(13 + 20 / 60, 10);
    expect(NAKSHATRA_SPAN * 27).toBeCloseTo(360, 10);
  });

  it("maps longitude boundaries correctly", () => {
    expect(nakshatraFromLongitude(0).number).toBe(1);
    expect(nakshatraFromLongitude(NAKSHATRA_SPAN - 1e-9).number).toBe(1);
    expect(nakshatraFromLongitude(NAKSHATRA_SPAN).number).toBe(2);
    expect(nakshatraFromLongitude(359.9999).number).toBe(27);
    expect(nakshatraFromLongitude(360).number).toBe(1);
    expect(nakshatraFromLongitude(-0.0001).number).toBe(27);
  });

  it("computes the four padas", () => {
    const start = 5 * NAKSHATRA_SPAN; // Ardra
    expect(nakshatraFromLongitude(start + 0.01).pada).toBe(1);
    expect(nakshatraFromLongitude(start + NAKSHATRA_SPAN / 4 + 0.01).pada).toBe(2);
    expect(nakshatraFromLongitude(start + NAKSHATRA_SPAN / 2 + 0.01).pada).toBe(3);
    expect(nakshatraFromLongitude(start + NAKSHATRA_SPAN - 0.01).pada).toBe(4);
  });
});

describe("Lahiri ayanamsa", () => {
  it("matches the published Lahiri value at J2000 (≈ 23°51′25″)", () => {
    expect(LAHIRI_AYANAMSA_J2000).toBeCloseTo(23.857, 3);
  });
});

describe("IST conversion", () => {
  it("converts IST wall time to UTC", () => {
    expect(istToUtc("2024-01-15", "05:30").toISOString()).toBe("2024-01-15T00:00:00.000Z");
    expect(formatIstTime(new Date("2024-01-15T00:00:00Z"))).toBe("05:30");
  });
  it("rejects impossible dates", () => {
    expect(() => calculateNakshatra({ date: "2024-02-30" })).toThrow();
    expect(() => calculateNakshatra({ date: "2024-01-15", time: "25:00" })).toThrow();
  });
});

/**
 * Independent reference: Drik Panchang day pages for Mumbai (IST),
 * checked 2026-11-29. See docs/calculator.md.
 */
describe("validated against Drik Panchang", () => {
  const cases = [
    // 15 Jan 2024: "Shatabhisha upto 08:07 AM", next "upto 06:10 AM, Jan 16"
    { date: "2024-01-15", before: "08:05", after: "08:09", from: 24, to: 25 },
    { date: "2024-01-16", before: "06:08", after: "06:13", from: 25, to: 26 },
    // 29 Nov 2026: "Pushya upto 10:59 AM"
    { date: "2026-11-29", before: "10:57", after: "11:01", from: 8, to: 9 },
  ];

  for (const c of cases) {
    it(`${c.date}: ${c.from} → ${c.to} between ${c.before} and ${c.after} IST`, () => {
      const a = istToUtc(c.date, c.before);
      const b = istToUtc(c.date, c.after);
      expect(nakshatraAt(a).number).toBe(c.from);
      expect(nakshatraAt(b).number).toBe(c.to);
      const t = findTransition(a, b);
      expect(t.getTime()).toBeGreaterThan(a.getTime());
      expect(t.getTime()).toBeLessThan(b.getTime());
    });
  }

  it("flags a birth time near a boundary", () => {
    const r = calculateNakshatra({ date: "2024-01-15", time: "08:00" });
    expect(r.kind).toBe("exact");
    if (r.kind === "exact") {
      expect(r.number).toBe(24);
      expect(r.nearBoundary).toBe(true);
    }
  });

  it("does not flag a time far from a boundary", () => {
    const r = calculateNakshatra({ date: "2024-01-15", time: "18:00" });
    expect(r.kind === "exact" && r.nearBoundary).toBe(false);
  });

  it("reports both options when birth time is unknown and the Nakshatra changes", () => {
    const r = calculateNakshatra({ date: "2024-01-15" });
    expect(r.kind).toBe("ambiguous");
    if (r.kind === "ambiguous") {
      expect(r.options.map((o) => o.number)).toEqual([24, 25]);
      expect(r.options[0].fromIst).toBe("00:00");
      expect(["08:06", "08:07"]).toContain(r.options[0].toIst);
    }
  });
});

describe("Nakshatra → tree mapping", () => {
  it("has exactly 27 entries in order with unique slugs", () => {
    expect(nakshatras).toHaveLength(27);
    nakshatras.forEach((n, i) => expect(n.number).toBe(i + 1));
    expect(new Set(nakshatras.map((n) => n.slug)).size).toBe(27);
  });

  it("maps calculator output to the Notion tree associations", () => {
    expect(getNakshatraByNumber(1)?.tree.botanicalName).toBe("Strychnos nux-vomica");
    expect(getNakshatraByNumber(8)?.tree.botanicalName).toBe("Ficus religiosa");
    expect(getNakshatraByNumber(10)?.tree.botanicalName).toBe("Ficus benghalensis");
    expect(getNakshatraByNumber(24)?.slug).toBe("shatabhisha");
    expect(getNakshatraByNumber(27)?.tree.botanicalName).toBe("Madhuca longifolia");
  });

  it("marks the three disputed associations as conflicting", () => {
    const conflicting = nakshatras.filter((n) => n.sourceVerification === "conflicting").map((n) => n.slug);
    expect(conflicting.sort()).toEqual(["anuradha", "shatabhisha", "vishakha"]);
  });
});
