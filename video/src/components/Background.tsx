import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS } from "../styles/theme";

/**
 * Continuous sky for the whole Reel. `dawn` (0..1) moves the palette from the
 * night sky towards a warm horizon glow, so the piece feels like one camera
 * move rather than separate slides.
 */
export const Sky: React.FC<{ dawn: number }> = ({ dawn }) => {
  const glow = interpolate(dawn, [0, 1], [0, 0.85]);
  const horizonY = interpolate(dawn, [0, 1], [118, 78]); // % from top
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(120% 70% at 50% 35%, #1E4A37 0%, ${COLORS.forest} 38%, ${COLORS.night} 100%)`,
        }}
      />
      {/* warm horizon light — rises as the story moves from sky to earth */}
      <AbsoluteFill
        style={{
          opacity: glow,
          background: `radial-gradient(90% 38% at 50% ${horizonY}%, rgba(214,206,150,0.55) 0%, rgba(166,183,154,0.22) 38%, rgba(23,61,45,0) 72%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Film grain + vignette — gives the vector artwork a photographic finish. */
export const Finish: React.FC = () => {
  const frame = useCurrentFrame();
  const tile = Math.floor(frame / 2) % 4;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Img
        src={staticFile(`images/grain-${tile}.png`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.07,
          mixBlendMode: "overlay",
          imageRendering: "auto",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(85% 60% at 50% 48%, rgba(0,0,0,0) 55%, rgba(4,14,10,0.55) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
