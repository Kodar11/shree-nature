/**
 * Brand illustrations, drawn in the visual language of the Shree Nature
 * emblem: a constellation arc, a broad canopy tree and layered hills.
 * Pure SVG + CSS animation classes from globals.css (no JS).
 */
import * as React from "react";
import { cn } from "@/lib/utils";

/** Deterministic pseudo-random star positions (stable across renders). */
function stars(count: number, seed: number) {
  let s = seed;
  const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: count }, (_, i) => ({ x: rand() * 100, y: rand() * 100, r: 0.6 + rand() * 1.3, d: (i % 7) * 0.5 }));
}

export function StarField({ count = 60, seed = 7, className }: { count?: number; seed?: number; className?: string }) {
  return (
    <svg className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden>
      {stars(count, seed).map((st, i) => (
        <circle key={i} cx={st.x} cy={st.y} r={st.r * 0.12} fill="#fff" className="anim-twinkle" style={{ "--d": `${st.d}s` } as React.CSSProperties} />
      ))}
    </svg>
  );
}

/** Five-star arc joined by lines, echoing the logo. Lines draw in. */
export function ConstellationArc({ className, glow = true }: { className?: string; glow?: boolean }) {
  const pts = [
    [20, 92],
    [62, 50],
    [120, 28],
    [178, 50],
    [220, 92],
  ];
  return (
    <svg viewBox="0 0 240 110" className={cn("anim-on-reveal", className)} aria-hidden>
      <polyline
        points={pts.map((p) => p.join(",")).join(" ")}
        fill="none"
        stroke="rgb(255 255 255 / 0.65)"
        strokeWidth="1.2"
        className="anim-draw"
        style={{ "--len": 320, "--d": "0.3s" } as React.CSSProperties}
      />
      {pts.map(([x, y], i) => (
        <g key={i} className="anim-pop" style={{ "--d": `${0.2 + i * 0.25}s` } as React.CSSProperties}>
          {glow ? <circle cx={x} cy={y} r={i === 2 ? 9 : 6} fill="rgb(255 246 214 / 0.18)" /> : null}
          <path
            d={`M${x} ${y - (i === 2 ? 9 : 6)} L${x + 1.4} ${y - 1.4} L${x + (i === 2 ? 9 : 6)} ${y} L${x + 1.4} ${y + 1.4} L${x} ${y + (i === 2 ? 9 : 6)} L${x - 1.4} ${y + 1.4} L${x - (i === 2 ? 9 : 6)} ${y} L${x - 1.4} ${y - 1.4} Z`}
            fill="#fffbe9"
          />
        </g>
      ))}
    </svg>
  );
}

/** Layered hills like the emblem's horizon. */
export function Hills({ className, tone = "night", base }: { className?: string; tone?: "night" | "day"; /** colour of the front hill — match the section that follows */ base?: string }) {
  const c = tone === "night" ? ["#1f4d39", "#245a43", base ?? "#2a5f47"] : ["#c6d2bd", "#a6b79a", base ?? "#8fa583"];
  return (
    <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className={cn("block w-full", className)} aria-hidden>
      <path d="M0 140 C 180 80 320 70 480 110 S 820 60 1000 100 S 1300 70 1440 110 V220 H0Z" fill={c[0]} opacity="0.85" />
      <path d="M0 170 C 220 120 400 130 620 150 S 1040 110 1240 140 S 1400 150 1440 145 V220 H0Z" fill={c[1]} opacity="0.9" />
      <path d="M0 195 C 260 170 520 180 760 190 S 1180 170 1440 185 V220 H0Z" fill={c[2]} />
    </svg>
  );
}

/**
 * A broad canopy tree that grows from the ground: trunk rises, canopy
 * clusters pop in, then the crown sways gently. `stage` lets a story show
 * seed → sapling → tree.
 */
export function GrowingTree({ className, stage = "tree", glow = true }: { className?: string; stage?: "seed" | "sapling" | "tree"; glow?: boolean }) {
  if (stage === "seed") {
    return (
      <svg viewBox="0 0 200 200" className={cn("anim-on-reveal", className)} aria-hidden>
        <ellipse cx="100" cy="170" rx="70" ry="10" fill="#3b2f20" opacity="0.25" />
        <path d="M60 168 Q100 150 140 168 Z" fill="#6b4e31" />
        <g className="anim-grow" style={{ "--d": "0.3s" } as React.CSSProperties}>
          <path d="M100 166 C 100 140, 100 128, 100 116" stroke="#4f7d3e" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M100 124 C 84 112, 74 114, 70 122 C 80 130, 92 130, 100 124Z" fill="#8cc06f" />
          <path d="M100 118 C 116 104, 128 106, 132 114 C 122 124, 108 124, 100 118Z" fill="#7fb466" />
        </g>
      </svg>
    );
  }
  if (stage === "sapling") {
    return (
      <svg viewBox="0 0 200 200" className={cn("anim-on-reveal", className)} aria-hidden>
        <path d="M66 178 L72 140 H128 L134 178 Z" fill="#b5703e" />
        <rect x="64" y="134" width="72" height="10" rx="3" fill="#c8824a" />
        <g className="anim-grow" style={{ "--d": "0.2s" } as React.CSSProperties}>
          <path d="M100 136 C 100 110 98 90 100 60" stroke="#4f3b26" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M100 100 C 84 92 72 94 66 102 C 78 112 92 110 100 100Z" fill="#7fb466" />
          <path d="M100 86 C 118 74 132 78 136 88 C 122 98 108 96 100 86Z" fill="#6fa25a" />
          <path d="M100 66 C 90 50 92 40 100 34 C 108 40 110 50 100 66Z" fill="#8cc06f" />
        </g>
      </svg>
    );
  }
  // Back layer (darker) then front layer (lighter) for a fuller, sunlit crown.
  const clusters = [
    [100, 70, 34, "#3f6f34"],
    [64, 86, 26, "#4a7c3c"],
    [136, 86, 26, "#4a7c3c"],
    [44, 104, 18, "#4f8440"],
    [156, 104, 18, "#4f8440"],
    [100, 44, 24, "#5f8f4e"],
    [76, 60, 22, "#6fa25a"],
    [124, 60, 22, "#6fa25a"],
    [84, 92, 22, "#6fa25a"],
    [116, 92, 22, "#6fa25a"],
    [100, 76, 22, "#7fb466"],
    [58, 96, 14, "#7fb466"],
    [142, 96, 14, "#7fb466"],
    [92, 50, 14, "#9bcb7c"],
    [114, 66, 12, "#b5d98f"],
  ] as const;
  return (
    <svg viewBox="0 0 200 200" className={cn("anim-on-reveal overflow-visible", className)} aria-hidden>
      {glow ? <ellipse cx="100" cy="150" rx="90" ry="40" fill="rgb(232 214 150 / 0.22)" className="anim-glow" /> : null}
      <g className="anim-grow" style={{ "--d": "0.1s" } as React.CSSProperties}>
        <path d="M94 176 C 96 150 92 130 86 112 M106 176 C 104 150 110 130 116 112 M96 140 C 84 128 70 122 60 112 M104 136 C 118 126 132 120 142 110" stroke="#3a2c1c" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M90 178 Q100 168 110 178 Z" fill="#3a2c1c" />
      </g>
      <g className="anim-sway">
        {clusters.map(([cx, cy, r, fill], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill={fill} className="anim-pop" style={{ "--d": `${0.7 + i * 0.08}s` } as React.CSSProperties} />
        ))}
      </g>
      <ellipse cx="100" cy="180" rx="60" ry="6" fill="#0c2219" opacity="0.25" />
    </svg>
  );
}

/** Drifting leaves for atmosphere. */
export function DriftingLeaves({ className, count = 6 }: { className?: string; count?: number }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="anim-drift absolute size-5 text-sage/70"
          style={{ left: `${(i * 17 + 8) % 92}%`, top: `${(i * 29 + 12) % 80}%`, "--d": `${i * -2.5}s` } as React.CSSProperties}
        >
          <path d="M4 20 C 4 10 10 4 20 4 C 20 14 14 20 4 20 Z M4 20 L 14 10" fill="currentColor" stroke="rgb(0 0 0 / 0.15)" strokeWidth="0.6" />
        </svg>
      ))}
    </div>
  );
}

/** Birds — used in the "grows for everyone" chapter. */
export function Birds({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 40" className={cn("anim-on-reveal", className)} aria-hidden>
      {[
        [10, 26, 0],
        [40, 12, 0.4],
        [78, 22, 0.8],
      ].map(([x, y, d], i) => (
        <path key={i} d={`M${x} ${y} q6 -7 12 0 q6 -7 12 0`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="anim-float" style={{ "--d": `${d}s` } as React.CSSProperties} />
      ))}
    </svg>
  );
}
