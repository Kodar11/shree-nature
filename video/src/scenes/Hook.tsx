import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AnimatedText } from "../components/AnimatedText";
import { Constellation, Point } from "../components/Constellation";
import { SparkleDefs } from "../components/Sparkle";
import { ON_SCREEN } from "../data/script";
import { BRAND_ARC, SAFE, VIDEO } from "../styles/theme";

// The brand's five-star arc, large, as the opening image.
const R = 690;
const CX = 540;
const CY = 1260;
export const HOOK_ARC: Point[] = BRAND_ARC.map(([dx, dy]) => [CX + dx * R, CY + dy * R]);

export const Hook: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, 66], [0.3, 1], { extrapolateRight: "clamp" });
  // slow push towards the constellation
  const push = interpolate(frame, [0, durationInFrames], [1, 1.14], { easing: Easing.inOut(Easing.quad) });
  const out = interpolate(frame, [durationInFrames - 16, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: `${CX}px 980px` }}>
        <svg width={VIDEO.width} height={VIDEO.height}>
          <SparkleDefs />
          <Constellation points={HOOK_ARC} progress={progress} starSize={26} lineWidth={2.4} twinkleFrame={frame} />
        </svg>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: SAFE.headlineTop + 20, left: SAFE.left, right: SAFE.left }}>
        <AnimatedText lines={[ON_SCREEN.hook[0]]} start={-10} stagger={5} exitAt={84} style={{ fontSize: 104 }} />
        <AnimatedText lines={[ON_SCREEN.hook[1]]} start={18} stagger={5} exitAt={86} accentLast style={{ fontSize: 104 }} />
      </div>
    </AbsoluteFill>
  );
};
