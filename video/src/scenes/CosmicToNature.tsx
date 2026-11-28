import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { AnimatedText } from "../components/AnimatedText";
import { Sparkle, SparkleDefs } from "../components/Sparkle";
import { Tree, treeLeafTargets } from "../components/Tree";
import { ON_SCREEN } from "../data/script";
import { COLORS, SAFE, VIDEO } from "../styles/theme";
import { ringPoint } from "./NakshatraIntro";

export const GROUND_Y = 1300;
const TREE = { x: 540, y: GROUND_Y, scale: 0.72 };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Stars drift down from the sky and settle as leaves on a line-drawn tree. */
export const CosmicToNature: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 18], [0, 1], clamp);
  const out = interpolate(frame, [durationInFrames - 22, durationInFrames], [1, 0], clamp);

  const treeProgress = interpolate(frame, [18, 175], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const groundDraw = interpolate(frame, [6, 40], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  const falling = useMemo(() => {
    const targets = treeLeafTargets("intro", 36);
    return targets.map((t, i) => {
      // first 27 start where the ring of Nakshatras was (lifted, as the previous scene exits upward)
      const [sx, sy] = i < 27 ? ringPoint(i) : [random(`fx${i}`) * VIDEO.width, 300 + random(`fy${i}`) * 400];
      return {
        sx,
        sy: sy - 120,
        tx: TREE.x + t.x * TREE.scale,
        ty: TREE.y + t.y * TREE.scale,
        delay: 4 + random(`fd${i}`) * 40 + (i < 27 ? 0 : 20),
        dur: 70 + random(`fu${i}`) * 30,
        wobble: random(`fw${i}`) * Math.PI * 2,
      };
    });
  }, []);

  return (
    <AbsoluteFill style={{ opacity: fadeIn * out }}>
      <svg width={VIDEO.width} height={VIDEO.height}>
        <SparkleDefs />
        {/* horizon */}
        <line
          x1={540 - 420 * groundDraw}
          x2={540 + 420 * groundDraw}
          y1={GROUND_Y}
          y2={GROUND_Y}
          stroke={COLORS.gold}
          strokeWidth={2}
          opacity={0.7}
        />
        <Tree {...TREE} progress={treeProgress} frame={frame} variant="line" />
        {falling.map((f, i) => {
          const t = interpolate(frame, [f.delay, f.delay + f.dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
          if (t <= 0 || t >= 1) return null;
          const x = f.sx + (f.tx - f.sx) * t + Math.sin(t * Math.PI * 2 + f.wobble) * 24 * (1 - t);
          const y = f.sy + (f.ty - f.sy) * t;
          const o = interpolate(t, [0, 0.1, 0.8, 1], [0, 1, 1, 0]);
          return <Sparkle key={i} x={x} y={y} size={10 * (1 - t * 0.5)} opacity={o} rotate={t * 90} />;
        })}
      </svg>
      <div style={{ position: "absolute", top: SAFE.headlineTop + 10, left: SAFE.left - 20, right: SAFE.left - 20 }}>
        <AnimatedText lines={ON_SCREEN.cosmic} start={34} stagger={4} variant="subhead" accentLast />
        <div style={{ marginTop: 22 }}>
          <AnimatedText lines={[ON_SCREEN.cosmicNote]} start={80} stagger={2} variant="note" />
        </div>
      </div>
    </AbsoluteFill>
  );
};
