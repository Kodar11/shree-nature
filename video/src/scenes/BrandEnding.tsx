import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AnimatedText, GoldRule } from "../components/AnimatedText";
import { Constellation, Point } from "../components/Constellation";
import { Logo } from "../components/LogoReveal";
import { SparkleDefs } from "../components/Sparkle";
import { Tree } from "../components/Tree";
import { ON_SCREEN } from "../data/script";
import { BRAND_ARC, VIDEO } from "../styles/theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Logo placement: centred in the mobile-safe area.
export const LOGO = { cx: 540, cy: 860, d: 700 };
const R = LOGO.d / 2;
const ARC: Point[] = BRAND_ARC.map(([dx, dy]) => [LOGO.cx + dx * R, LOGO.cy + dy * R]);
// the logo's tree trunk meets the ground at ~0.25 R below centre
const TRUNK_BASE_Y = LOGO.cy + 0.255 * R;

/**
 * A tree silhouette with the constellation above it — drawn exactly where the
 * logo's own tree and stars sit — then the real logo dissolves in on top, so
 * the animation "becomes" the logo without altering the logo itself.
 */
export const BrandEnding: React.FC<{ durationInFrames: number }> = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 20], [0, 1], clamp);
  const arc = interpolate(frame, [4, 58], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const sil = interpolate(frame, [0, 40], [0.55, 1], clamp);

  const logoIn = interpolate(frame, [48, 84], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const logoScale = interpolate(frame, [48, 100], [0.965, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const glow = interpolate(frame, [70, 110], [0, 1], clamp);
  const drawingOut = interpolate(frame, [62, 90], [1, 0], clamp);

  const rule = interpolate(frame, [92, 118], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <svg width={VIDEO.width} height={VIDEO.height} style={{ opacity: drawingOut }}>
        <SparkleDefs />
        <Tree x={LOGO.cx} y={TRUNK_BASE_Y} scale={0.34} progress={sil} frame={frame} variant="silhouette" />
        <Constellation points={ARC} progress={arc} starSize={15} lineWidth={1.8} twinkleFrame={frame} />
      </svg>
      <Logo cx={LOGO.cx} cy={LOGO.cy} diameter={LOGO.d} opacity={logoIn} scale={logoScale} glow={glow} />
      <div style={{ position: "absolute", top: LOGO.cy + R + 70, left: 60, right: 60 }}>
        <GoldRule progress={rule} width={300} />
        <div style={{ marginTop: 30 }}>
          <AnimatedText lines={[ON_SCREEN.cta]} start={100} stagger={4} variant="cta" />
        </div>
      </div>
    </AbsoluteFill>
  );
};
