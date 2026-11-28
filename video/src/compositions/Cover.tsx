import React from "react";
import { AbsoluteFill } from "remotion";
import { AnimatedText } from "../components/AnimatedText";
import { Finish, Sky } from "../components/Background";
import { Constellation, Point } from "../components/Constellation";
import { loadBrandFonts } from "../components/Fonts";
import { Logo } from "../components/LogoReveal";
import { SparkleDefs } from "../components/Sparkle";
import { Starfield } from "../components/Starfield";
import { Tree } from "../components/Tree";
import { BRAND_ARC, COLORS, FONTS, VIDEO } from "../styles/theme";

loadBrandFonts();

// All key elements sit inside y ≈ 330–1590, so the 4:5 / 3:4 profile-grid crop keeps them.
const ARC_R = 520;
const ARC_C = { x: 540, y: 1460 };
const ARC: Point[] = BRAND_ARC.map(([dx, dy]) => [ARC_C.x + dx * ARC_R, ARC_C.y + dy * ARC_R]);

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COLORS.night }}>
    <Sky dawn={0.75} />
    <Starfield opacity={0.9} count={110} seed="cover" />
    <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
      <SparkleDefs />
      <Constellation points={ARC} progress={1} starSize={20} lineWidth={2} twinkleFrame={0} />
      <line x1={180} x2={900} y1={1570} y2={1570} stroke={COLORS.gold} strokeWidth={2} opacity={0.6} />
      <Tree x={540} y={1570} scale={0.44} progress={1} frame={0} variant="line" />
    </svg>
    <Logo cx={540} cy={420} diameter={230} />
    <div style={{ position: "absolute", top: 600, left: 70, right: 70, textAlign: "center" }}>
      <div style={{ fontFamily: FONTS.sans, fontSize: 28, letterSpacing: 5, color: COLORS.sage, textTransform: "uppercase" }}>
        Nakshatra Tree Series · 01
      </div>
      <div style={{ marginTop: 26 }}>
        <AnimatedText lines={["What are the", "27 Nakshatra", "Trees?"]} start={-100} style={{ fontSize: 118, lineHeight: 1.0 }} accentLast />
      </div>
    </div>
    <Finish />
  </AbsoluteFill>
);
