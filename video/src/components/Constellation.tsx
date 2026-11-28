import React from "react";
import { Easing, interpolate } from "remotion";
import { COLORS } from "../styles/theme";
import { Sparkle } from "./Sparkle";

export type Point = [number, number];

/**
 * Stars that appear one after another and are joined by hand-drawn-feeling
 * lines. `progress` 0..1 drives the whole reveal, so the same component works
 * in a video (animated) and on a cover still (progress = 1).
 * Lines stop short of each star, as in the logo.
 */
export const Constellation: React.FC<{
  points: Point[];
  progress: number;
  starSize?: number;
  lineColor?: string;
  lineOpacity?: number;
  lineWidth?: number;
  starOpacity?: number;
  twinkleFrame?: number;
}> = ({
  points,
  progress,
  starSize = 22,
  lineColor = COLORS.cream,
  lineOpacity = 0.75,
  lineWidth = 2.2,
  starOpacity = 1,
  twinkleFrame = 0,
}) => {
  const n = points.length;
  const gap = starSize * 0.9;
  return (
    <g>
      {points.slice(0, -1).map((p, i) => {
        const q = points[i + 1];
        const start = 0.18 + (i / (n - 1)) * 0.7;
        const t = interpolate(progress, [start, start + 0.7 / (n - 1)], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        });
        const dx = q[0] - p[0];
        const dy = q[1] - p[1];
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;
        const x1 = p[0] + ux * gap;
        const y1 = p[1] + uy * gap;
        const x2 = q[0] - ux * gap;
        const y2 = q[1] - uy * gap;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x1 + (x2 - x1) * t}
            y2={y1 + (y2 - y1) * t}
            stroke={lineColor}
            strokeWidth={lineWidth}
            strokeLinecap="round"
            opacity={lineOpacity}
          />
        );
      })}
      {points.map((p, i) => {
        const start = (i / n) * 0.75;
        const a = interpolate(progress, [start, start + 0.18], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.back(2)),
        });
        const twinkle = 0.9 + 0.1 * Math.sin(twinkleFrame / 9 + i * 1.7);
        const isMain = i === Math.floor(n / 2);
        return (
          <Sparkle
            key={i}
            x={p[0]}
            y={p[1]}
            size={(isMain ? starSize * 1.55 : starSize) * a * twinkle}
            opacity={Math.min(1, a * 1.2) * starOpacity}
          />
        );
      })}
    </g>
  );
};
