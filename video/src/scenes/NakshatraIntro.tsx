import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AnimatedText } from "../components/AnimatedText";
import { Sparkle, SparkleDefs } from "../components/Sparkle";
import { ON_SCREEN } from "../data/script";
import { COLORS, FONTS, SAFE, VIDEO } from "../styles/theme";

// 27 Nakshatras as equal divisions of the moon's path (a ring).
export const RING = { cx: 540, cy: 950, r: 310 };
export const ringPoint = (i: number): [number, number] => {
  const a = -Math.PI / 2 + (i / 27) * Math.PI * 2;
  return [RING.cx + Math.cos(a) * RING.r, RING.cy + Math.sin(a) * RING.r];
};
const BIRTH_INDEX = 8; // illustrative position only — not a specific Nakshatra

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const NakshatraIntro: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 10], [0, 1], clamp);
  const out = interpolate(frame, [durationInFrames - 20, durationInFrames], [1, 0], clamp);
  const lift = interpolate(frame, [durationInFrames - 30, durationInFrames], [0, -120], { ...clamp, easing: Easing.in(Easing.quad) });

  const ringDraw = interpolate(frame, [0, 46], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const circumference = 2 * Math.PI * RING.r;

  // Moon travels the path, then settles on one division ("your birth Nakshatra").
  const settleAt = 86;
  const targetAngle = (BIRTH_INDEX + 0.5) / 27; // fraction of a full turn
  const travel = interpolate(frame, [18, settleAt], [0, 1 + targetAngle], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const moonA = -Math.PI / 2 + travel * Math.PI * 2;
  const moonX = RING.cx + Math.cos(moonA) * RING.r;
  const moonY = RING.cy + Math.sin(moonA) * RING.r;
  const moonOn = interpolate(frame, [16, 28], [0, 1], clamp);

  const highlight = interpolate(frame, [settleAt - 6, settleAt + 14], [0, 1], clamp);
  const a1 = -Math.PI / 2 + (BIRTH_INDEX / 27) * Math.PI * 2;
  const a2 = -Math.PI / 2 + ((BIRTH_INDEX + 1) / 27) * Math.PI * 2;
  const arcR = RING.r;
  const arcPath = `M ${RING.cx + Math.cos(a1) * arcR} ${RING.cy + Math.sin(a1) * arcR} A ${arcR} ${arcR} 0 0 1 ${RING.cx + Math.cos(a2) * arcR} ${RING.cy + Math.sin(a2) * arcR}`;

  const centreA = interpolate(frame, [30, 44, settleAt - 8, settleAt], [0, 1, 1, 0], clamp);
  const centreB = interpolate(frame, [settleAt + 2, settleAt + 18], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ opacity: fadeIn * out }}>
      <AbsoluteFill style={{ transform: `translateY(${lift}px)` }}>
        <svg width={VIDEO.width} height={VIDEO.height}>
          <SparkleDefs />
          <defs>
            <radialGradient id="moonGlow">
              <stop offset="0%" stopColor="#FFF8DF" stopOpacity={0.95} />
              <stop offset="30%" stopColor="#F5F2E8" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#F5F2E8" stopOpacity={0} />
            </radialGradient>
          </defs>
          {/* the moon's path */}
          <circle
            cx={RING.cx}
            cy={RING.cy}
            r={RING.r}
            fill="none"
            stroke={COLORS.sage}
            strokeWidth={1.6}
            opacity={0.55}
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - ringDraw)}
            transform={`rotate(-90 ${RING.cx} ${RING.cy})`}
          />
          {/* 27 division ticks */}
          {new Array(27).fill(0).map((_, i) => {
            const t = interpolate(frame, [8 + i * 1.5, 18 + i * 1.5], [0, 1], clamp);
            const [x, y] = ringPoint(i);
            return <circle key={i} cx={x} cy={y} r={4.2 * t} fill={COLORS.cream} opacity={0.9 * t} />;
          })}
          {/* the chosen division */}
          <path d={arcPath} fill="none" stroke={COLORS.gold} strokeWidth={7} strokeLinecap="round" opacity={highlight} />
          {/* moon */}
          <circle cx={moonX} cy={moonY} r={70} fill="url(#moonGlow)" opacity={moonOn} />
          <circle cx={moonX} cy={moonY} r={15} fill="#FBF7EA" opacity={moonOn} />
          <Sparkle x={moonX} y={moonY} size={30 * highlight} opacity={highlight * 0.9} />
        </svg>
        {/* ring centre labels */}
        <div
          style={{
            position: "absolute",
            left: RING.cx - 220,
            top: RING.cy - 110,
            width: 440,
            height: 220,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ position: "absolute", opacity: centreA, textAlign: "center" }}>
            <div style={{ fontFamily: FONTS.serif, fontWeight: 600, fontSize: 150, lineHeight: 1, color: COLORS.cream }}>27</div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 24, letterSpacing: 3, textTransform: "uppercase", color: COLORS.sage, marginTop: 8 }}>
              parts of the moon&rsquo;s path
            </div>
          </div>
          <div style={{ position: "absolute", opacity: centreB, textAlign: "center" }}>
            <div style={{ fontFamily: FONTS.sans, fontSize: 24, letterSpacing: 3, textTransform: "uppercase", color: COLORS.gold }}>
              at your birth
            </div>
            <div style={{ fontFamily: FONTS.serif, fontStyle: "italic", fontWeight: 500, fontSize: 58, lineHeight: 1.05, color: COLORS.cream, marginTop: 6 }}>
              your Nakshatra
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: SAFE.headlineTop + 30, left: SAFE.left, right: SAFE.left }}>
        <AnimatedText lines={[ON_SCREEN.intro]} start={12} stagger={5} variant="subhead" style={{ fontSize: 78 }} />
      </div>
    </AbsoluteFill>
  );
};
