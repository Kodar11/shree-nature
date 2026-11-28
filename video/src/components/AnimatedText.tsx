import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../styles/theme";

type Variant = "headline" | "subhead" | "note" | "cta";

const STYLES: Record<Variant, React.CSSProperties> = {
  headline: { fontFamily: FONTS.serif, fontWeight: 600, fontSize: 92, lineHeight: 1.05, letterSpacing: 0.5, color: COLORS.cream },
  subhead: { fontFamily: FONTS.serif, fontWeight: 500, fontSize: 66, lineHeight: 1.12, color: COLORS.cream },
  note: { fontFamily: FONTS.sans, fontWeight: 400, fontSize: 30, letterSpacing: 2.4, textTransform: "uppercase", color: COLORS.sage },
  cta: { fontFamily: FONTS.serif, fontWeight: 600, fontSize: 70, lineHeight: 1.1, color: COLORS.cream },
};

/**
 * Elegant word-by-word reveal: each word rises 18 px, unblurs and fades in.
 * `start` is relative to the current Sequence. `exitAt` fades the block out.
 */
export const AnimatedText: React.FC<{
  lines: readonly string[];
  start?: number;
  stagger?: number;
  variant?: Variant;
  exitAt?: number;
  exitDuration?: number;
  style?: React.CSSProperties;
  accentLast?: boolean;
}> = ({ lines, start = 0, stagger = 4, variant = "headline", exitAt, exitDuration = 12, style, accentLast }) => {
  const frame = useCurrentFrame();
  const exit = exitAt === undefined ? 1 : interpolate(frame, [exitAt, exitAt + exitDuration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  let wordIndex = 0;
  return (
    <div style={{ textAlign: "center", opacity: exit, ...STYLES[variant], ...style }}>
      {lines.map((line, li) => (
        <div key={li} style={{ whiteSpace: "nowrap" }}>
          {line.split(" ").map((word, wi) => {
            const delay = start + wordIndex++ * stagger;
            const t = interpolate(frame, [delay, delay + 16], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            });
            const accent = accentLast && li === lines.length - 1;
            return (
              <span
                key={wi}
                style={{
                  display: "inline-block",
                  marginRight: "0.26em",
                  opacity: t,
                  transform: `translateY(${(1 - t) * 18}px)`,
                  filter: `blur(${(1 - t) * 6}px)`,
                  color: accent ? COLORS.leafLight : undefined,
                  fontStyle: accent ? "italic" : undefined,
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Thin gold rule with a centred diamond — echoes the divider under the logo wordmark. */
export const GoldRule: React.FC<{ progress: number; width?: number }> = ({ progress, width = 260 }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, opacity: progress }}>
    <div style={{ height: 2, width: (width / 2) * progress, background: COLORS.gold, opacity: 0.8 }} />
    <div style={{ width: 9, height: 9, background: COLORS.gold, transform: "rotate(45deg)" }} />
    <div style={{ height: 2, width: (width / 2) * progress, background: COLORS.gold, opacity: 0.8 }} />
  </div>
);
