import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Cue } from "../data/script";
import { COLORS, FONTS, SAFE } from "../styles/theme";

/**
 * Burned-in subtitles. Positioned above Instagram's caption overlay and kept
 * inside the left/right safe margins. Uses a soft dark backing for contrast on
 * any background, without a heavy box.
 */
export const Subtitles: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cue = cues.find((c) => t >= c.start && t < c.end && !c.onScreen);
  if (!cue) return null;
  const fadeIn = interpolate(t, [cue.start, cue.start + 0.18], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(t, [cue.end - 0.18, cue.end], [1, 0], { extrapolateLeft: "clamp" });
  const o = Math.min(fadeIn, fadeOut);
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.left,
        right: SAFE.right - 30,
        top: SAFE.subtitleCenterY - 70,
        height: 140,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: o,
      }}
    >
      <div
        style={{
          fontFamily: FONTS.sans,
          fontWeight: 500,
          fontSize: 40,
          lineHeight: 1.32,
          color: COLORS.cream,
          textAlign: "center",
          whiteSpace: "pre-line",
          padding: "14px 30px",
          borderRadius: 22,
          background: "rgba(8, 22, 16, 0.58)",
          boxShadow: "0 0 40px rgba(8,22,16,0.45)",
          textShadow: "0 2px 10px rgba(0,0,0,0.45)",
          transform: `translateY(${(1 - fadeIn) * 8}px)`,
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};
