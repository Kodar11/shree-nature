import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { COLORS, VIDEO } from "../styles/theme";

type Star = { x: number; y: number; r: number; delay: number; phase: number; depth: number };

const makeStars = (count: number, seed: string): Star[] =>
  new Array(count).fill(0).map((_, i) => ({
    x: random(`${seed}-x-${i}`) * VIDEO.width,
    y: random(`${seed}-y-${i}`) * VIDEO.height * 0.92,
    r: 0.8 + random(`${seed}-r-${i}`) ** 3 * 3.2,
    delay: random(`${seed}-d-${i}`) * 50,
    phase: random(`${seed}-p-${i}`) * Math.PI * 2,
    depth: 0.3 + random(`${seed}-z-${i}`) * 0.7,
  }));

/**
 * Twinkling star particles. Stars fade in one by one (some are visible on the
 * very first frame so the Reel never opens on an empty screen). `drift` moves
 * the layer for parallax; deeper stars move less.
 */
export const Starfield: React.FC<{
  opacity: number;
  drift?: number;
  count?: number;
  seed?: string;
}> = ({ opacity, drift = 0, count = 150, seed = "sky" }) => {
  const frame = useCurrentFrame();
  const stars = useMemo(() => makeStars(count, seed), [count, seed]);
  return (
    <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0, opacity }}>
      {stars.map((st, i) => {
        const appear = i < count * 0.25 ? 1 : interpolate(frame, [st.delay, st.delay + 18], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const twinkle = 0.55 + 0.45 * Math.sin(frame / (14 + st.depth * 10) + st.phase);
        return (
          <circle
            key={i}
            cx={st.x}
            cy={st.y - drift * st.depth}
            r={st.r}
            fill={COLORS.cream}
            opacity={appear * twinkle * (0.35 + st.depth * 0.65)}
          />
        );
      })}
    </svg>
  );
};
