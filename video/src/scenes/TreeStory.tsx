import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { AnimatedText } from "../components/AnimatedText";
import { Tree } from "../components/Tree";
import { ON_SCREEN } from "../data/script";
import { COLORS, SAFE, VIDEO } from "../styles/theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SOIL_Y = 1170;

const ROOTS = [
  "M540,1172 C 536,1210 520,1240 492,1272",
  "M540,1172 C 546,1214 566,1246 598,1282",
  "M540,1172 C 541,1222 538,1266 536,1318",
  "M526,1236 C 508,1252 486,1262 460,1266",
  "M552,1236 C 572,1256 600,1266 624,1268",
  "M537,1280 C 526,1296 514,1306 500,1312",
  "M540,1290 C 552,1304 566,1312 580,1316",
];

// leaf outline (1 unit long) used for the sapling's leaves
const LEAF = "M0,0 C 0.22,-0.38 0.74,-0.44 1,0 C 0.74,0.42 0.22,0.36 0,0 Z";

const Sapling: React.FC<{ frame: number }> = ({ frame }) => {
  const stem = interpolate(frame, [18, 84], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const roots = interpolate(frame, [26, 118], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const leaf = (start: number) => interpolate(frame, [start, start + 34], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const sway = Math.sin(frame / 26) * 2.5;
  const stemTopY = SOIL_Y - 260 * stem;
  const stemPath = `M540,${SOIL_Y} C 532,${SOIL_Y - 90 * stem} 552,${SOIL_Y - 170 * stem} ${544 + sway * 0.5},${stemTopY}`;
  const leaves = [
    { start: 70, side: -1, y: stemTopY, len: 150, ang: -28 },
    { start: 78, side: 1, y: stemTopY, len: 140, ang: -22 },
    { start: 104, side: -1, y: SOIL_Y - 130 * stem, len: 96, ang: -10 },
    { start: 112, side: 1, y: SOIL_Y - 150 * stem, len: 88, ang: -6 },
  ];
  return (
    <g>
      <defs>
        <linearGradient id="leafFill" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor={COLORS.leafDeep} />
          <stop offset="70%" stopColor="#8FAA74" />
          <stop offset="100%" stopColor={COLORS.leafLight} />
        </linearGradient>
      </defs>
      {ROOTS.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          fill="none"
          stroke={COLORS.gold}
          strokeWidth={i < 3 ? 3.2 : 2}
          strokeLinecap="round"
          strokeDasharray={1}
          strokeDashoffset={1 - interpolate(roots, [i * 0.07, Math.min(1, i * 0.07 + 0.55)], [0, 1], clamp)}
          opacity={0.75}
        />
      ))}
      <path d={stemPath} fill="none" stroke="#5E7A4A" strokeWidth={7} strokeLinecap="round" />
      {leaves.map((l, i) => {
        const t = leaf(l.start);
        if (t <= 0) return null;
        const rot = l.side < 0 ? 180 - l.ang + sway : l.ang + sway;
        return (
          <g key={i} transform={`translate(${544 + sway * 0.5} ${l.y}) rotate(${rot}) scale(${l.len * t} ${l.len * t * (0.6 + 0.4 * t)})`}>
            <path d={LEAF} fill="url(#leafFill)" />
            <path d="M0.04,0 C 0.4,-0.04 0.7,-0.02 0.96,0" fill="none" stroke={COLORS.leafLight} strokeWidth={0.012} opacity={0.7} />
          </g>
        );
      })}
    </g>
  );
};

const LightRays: React.FC<{ frame: number; opacity: number }> = ({ frame, opacity }) => {
  const rays = [-8, 0, 9, 17, 26];
  return (
    <g opacity={opacity} transform={`rotate(${Math.sin(frame / 90) * 2} 980 120)`}>
      <defs>
        <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF3C8" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#FFF3C8" stopOpacity={0} />
        </linearGradient>
      </defs>
      {rays.map((a, i) => (
        <polygon
          key={i}
          points="960,60 1010,60 1110,1500 860,1500"
          fill="url(#ray)"
          opacity={0.16 + 0.08 * Math.sin(frame / 30 + i)}
          transform={`rotate(${a + 18} 985 60)`}
        />
      ))}
    </g>
  );
};

const Motes: React.FC<{ frame: number; opacity: number }> = ({ frame, opacity }) => {
  const motes = useMemo(
    () =>
      new Array(26).fill(0).map((_, i) => ({
        x: random(`mx${i}`) * VIDEO.width,
        y: 500 + random(`my${i}`) * 900,
        r: 2 + random(`mr${i}`) * 5,
        sp: 0.4 + random(`ms${i}`) * 0.8,
        ph: random(`mp${i}`) * 6.28,
      })),
    [],
  );
  return (
    <g opacity={opacity}>
      {motes.map((m, i) => (
        <circle
          key={i}
          cx={m.x + Math.sin(frame / 40 + m.ph) * 16}
          cy={m.y - frame * m.sp}
          r={m.r}
          fill="#FFF6D6"
          opacity={0.25 + 0.25 * Math.sin(frame / 20 + m.ph)}
          style={{ filter: "blur(1.5px)" }}
        />
      ))}
    </g>
  );
};

/** Sapling close-up (roots, stem, unfurling leaves) → camera pulls back as a full tree grows. */
export const TreeStory: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 20], [0, 1], clamp);
  const out = interpolate(frame, [durationInFrames - 22, durationInFrames], [1, 0], clamp);

  // phase B — pull back
  const pull = interpolate(frame, [128, 182], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const closeScale = interpolate(pull, [0, 1], [1, 0.32]);
  const closeShiftY = interpolate(pull, [0, 1], [0, 150]);
  const treeProgress = interpolate(frame, [136, 204], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const soilOpacity = interpolate(pull, [0, 0.8], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ opacity: fadeIn * out }}>
      <svg width={VIDEO.width} height={VIDEO.height}>
        <defs>
          <linearGradient id="soil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2B2A1C" stopOpacity={0.95} />
            <stop offset="100%" stopColor={COLORS.night} stopOpacity={1} />
          </linearGradient>
          <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1C3A29" />
            <stop offset="100%" stopColor={COLORS.night} />
          </linearGradient>
        </defs>
        <LightRays frame={frame} opacity={interpolate(frame, [10, 50], [0, 1], clamp)} />
        {/* far ground for the pulled-back view */}
        <g opacity={pull}>
          <path d="M0,1300 C 220,1240 360,1262 540,1290 C 720,1262 880,1236 1080,1290 L1080,1920 L0,1920 Z" fill="url(#ground)" />
          <path d="M0,1250 C 160,1170 300,1200 420,1240 L0,1290 Z" fill="#244634" opacity={0.6} />
          <path d="M1080,1240 C 930,1160 780,1196 680,1250 L1080,1290 Z" fill="#244634" opacity={0.6} />
        </g>
        <Tree x={540} y={1292} scale={0.6} progress={treeProgress} frame={frame} variant="painted" opacity={interpolate(pull, [0.3, 0.8], [0, 1], clamp)} />
        {/* close-up layer */}
        <g
          transform={`translate(540 ${SOIL_Y + closeShiftY}) scale(${closeScale}) translate(-540 ${-SOIL_Y})`}
          opacity={interpolate(pull, [0.4, 0.85], [1, 0], clamp)}
        >
          <rect x={-400} y={SOIL_Y} width={1880} height={700} fill="url(#soil)" opacity={soilOpacity} />
          <line x1={-400} x2={1480} y1={SOIL_Y} y2={SOIL_Y} stroke={COLORS.gold} strokeWidth={1.5} opacity={0.35 * soilOpacity} />
          <Sapling frame={frame} />
        </g>
        <Motes frame={frame} opacity={interpolate(frame, [20, 60], [0, 0.9], clamp)} />
      </svg>
      <div style={{ position: "absolute", top: SAFE.headlineTop + 40, left: SAFE.left - 40, right: SAFE.left - 40 }}>
        <AnimatedText lines={[ON_SCREEN.tree.join(" ")]} start={12} stagger={34} style={{ fontSize: 96 }} />
      </div>
    </AbsoluteFill>
  );
};
