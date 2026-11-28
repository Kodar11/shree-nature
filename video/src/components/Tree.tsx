import React, { useMemo } from "react";
import { Easing, interpolate, random } from "remotion";
import { COLORS } from "../styles/theme";

/**
 * A generic, non-species-specific tree built procedurally (deterministic seed),
 * so it is never presented as a photograph of a particular Nakshatra tree.
 *
 * variant:
 *  - "line":       botanical line drawing — cream strokes, leaf outlines (stars → tree)
 *  - "painted":    living tree — dark bark, layered back-lit foliage
 *  - "silhouette": dark shape against the horizon (brand ending)
 */
type Branch = { x1: number; y1: number; x2: number; y2: number; depth: number; start: number; width: number; tip: boolean };
type Leaf = { x: number; y: number; angle: number; size: number; start: number; tone: number; phase: number };

const MAX_DEPTH = 7;

const build = (seed: string) => {
  const branches: Branch[] = [];
  const leaves: Leaf[] = [];
  let k = 0;
  const grow = (x: number, y: number, angle: number, len: number, depth: number, start: number, width: number) => {
    const rad = (angle * Math.PI) / 180;
    const x2 = x + Math.sin(rad) * len;
    const y2 = y - Math.cos(rad) * len;
    const tip = depth === MAX_DEPTH;
    branches.push({ x1: x, y1: y, x2, y2, depth, start, width, tip });
    const end = start + 0.11;
    if (depth >= MAX_DEPTH - 2) {
      const n = tip ? 7 : 3;
      for (let i = 0; i < n; i++) {
        const id = `${seed}-leaf-${k++}`;
        leaves.push({
          x: x2 + (random(id + "x") - 0.5) * 46,
          y: y2 + (random(id + "y") - 0.5) * 40,
          angle: random(id + "a") * 360,
          size: 13 + random(id + "s") * 13,
          start: end + random(id + "t") * 0.12,
          tone: random(id + "c"),
          phase: random(id + "p") * Math.PI * 2,
        });
      }
    }
    if (depth >= MAX_DEPTH) return;
    const r = (s: string) => random(`${seed}-${depth}-${branches.length}-${s}`);
    const children = depth < 2 ? 2 : r("n") > 0.7 ? 3 : 2;
    // wide spreading crown: the trunk splits early (like the logo's tree)
    const spread = depth === 0 ? 30 : 22 + r("sp") * 16;
    for (let c = 0; c < children; c++) {
      const side = children === 2 ? (c === 0 ? -1 : 1) : c - 1;
      const a = angle + side * spread + (r(`j${c}`) - 0.5) * 14;
      // bias towards horizontal at the outer crown
      const bias = depth >= 3 ? Math.sign(a) * 6 : 0;
      grow(x2, y2, a + bias, len * (0.74 + r(`l${c}`) * 0.1), depth + 1, end + r(`d${c}`) * 0.02, width * 0.66);
    }
  };
  grow(0, 0, 0, 210, 0, 0, 38);
  return { branches, leaves };
};

const LEAF_PATH = "M0,0 C 0.25,-0.42 0.72,-0.46 1,0 C 0.72,0.46 0.25,0.42 0,0 Z";

export const Tree: React.FC<{
  x: number;
  y: number;
  scale?: number;
  progress: number;
  frame: number;
  variant: "line" | "painted" | "silhouette";
  opacity?: number;
  seed?: string;
}> = ({ x, y, scale = 1, progress, frame, variant, opacity = 1, seed = "intro" }) => {
  const { branches, leaves } = useMemo(() => build(seed), [seed]);
  const p = progress * 0.82; // leave room so the last leaves finish at progress = 1
  const ease = Easing.out(Easing.cubic);

  const barkColor = variant === "line" ? COLORS.cream : variant === "silhouette" ? "#0A1A12" : "#22301F";
  const sway = (ph: number, amt: number) => Math.sin(frame / 38 + ph) * amt;

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {branches.map((b, i) => {
        const t = interpolate(p, [b.start, b.start + 0.11], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
        if (t <= 0) return null;
        const w = variant === "line" ? Math.max(1.2, 3.2 - b.depth * 0.32) : Math.max(1.5, b.width);
        return (
          <line
            key={i}
            x1={b.x1}
            y1={b.y1}
            x2={b.x1 + (b.x2 - b.x1) * t}
            y2={b.y1 + (b.y2 - b.y1) * t}
            stroke={barkColor}
            strokeWidth={w}
            strokeLinecap="round"
            opacity={variant === "line" ? 0.82 : 1}
          />
        );
      })}
      {leaves.map((l, i) => {
        const t = interpolate(p, [l.start, l.start + 0.08], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
        if (t <= 0) return null;
        const s = l.size * t * (variant === "line" ? 0.9 : variant === "painted" ? 2.0 : 1.6);
        const rot = l.angle + sway(l.phase, variant === "silhouette" ? 2 : 5);
        if (variant === "line") {
          return (
            <path
              key={i}
              d={LEAF_PATH}
              transform={`translate(${l.x} ${l.y}) rotate(${rot}) scale(${s})`}
              fill="none"
              stroke={l.tone > 0.6 ? COLORS.gold : COLORS.leafLight}
              strokeWidth={1.6 / s}
              opacity={0.9}
            />
          );
        }
        if (variant === "silhouette") {
          return <path key={i} d={LEAF_PATH} transform={`translate(${l.x} ${l.y}) rotate(${rot}) scale(${s * 1.3})`} fill="#0A1A12" />;
        }
        const fill = l.tone < 0.33 ? COLORS.leafDeep : l.tone < 0.75 ? "#7E9A6C" : COLORS.leafLight;
        return (
          <path
            key={i}
            d={LEAF_PATH}
            transform={`translate(${l.x + sway(l.phase, 1.5)} ${l.y}) rotate(${rot}) scale(${s})`}
            fill={fill}
            opacity={0.78 + l.tone * 0.2}
          />
        );
      })}
    </g>
  );
};

/** Positions of the leaf clusters, for effects that send stars onto the tree. */
export const treeLeafTargets = (seed = "intro", count = 40) => {
  const { leaves } = build(seed);
  const step = Math.max(1, Math.floor(leaves.length / count));
  return leaves.filter((_, i) => i % step === 0).slice(0, count);
};
