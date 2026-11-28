import React from "react";
import { COLORS } from "../styles/theme";

/** Four-point star with a soft halo — the star glyph used in the Shree Nature logo. */
export const Sparkle: React.FC<{
  x: number;
  y: number;
  size: number;
  opacity?: number;
  color?: string;
  glow?: number;
  rotate?: number;
}> = ({ x, y, size, opacity = 1, color = COLORS.cream, glow = 1, rotate = 0 }) => {
  const r = size;
  const w = size * 0.16;
  // long vertical/horizontal rays + short diagonal rays
  const d = `M0,${-r} L${w},${-w} L${r},0 L${w},${w} L0,${r} L${-w},${w} L${-r},0 L${-w},${-w} Z`;
  const r2 = r * 0.45;
  const w2 = w * 0.8;
  const d2 = `M0,${-r2} L${w2},${-w2} L${r2},0 L${w2},${w2} L0,${r2} L${-w2},${w2} L${-r2},0 L${-w2},${-w2} Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`} opacity={opacity}>
      <circle r={size * 1.6} fill="url(#sparkleHalo)" opacity={0.55 * glow} />
      <path d={d} fill={color} />
      <path d={d2} fill={color} transform="rotate(45)" opacity={0.85} />
      <circle r={size * 0.12} fill="#FFFFFF" />
    </g>
  );
};

/** Put once inside each <svg> that renders sparkles. */
export const SparkleDefs: React.FC = () => (
  <defs>
    <radialGradient id="sparkleHalo">
      <stop offset="0%" stopColor="#FFFBEA" stopOpacity={0.9} />
      <stop offset="35%" stopColor="#F5F2E8" stopOpacity={0.25} />
      <stop offset="100%" stopColor="#F5F2E8" stopOpacity={0} />
    </radialGradient>
  </defs>
);
