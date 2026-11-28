import React from "react";
import { Img, staticFile } from "remotion";

/**
 * The approved Shree Nature logo (public/brand/shree-nature-logo.png), shown
 * unaltered. The only processing is a circular alpha mask that removes the
 * black square corners of the source PNG.
 */
export const LOGO_SRC = "brand/shree-nature-logo-circle.png";

export const Logo: React.FC<{
  cx: number;
  cy: number;
  diameter: number;
  opacity?: number;
  scale?: number;
  glow?: number;
}> = ({ cx, cy, diameter, opacity = 1, scale = 1, glow = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: cx - diameter / 2,
      top: cy - diameter / 2,
      width: diameter,
      height: diameter,
      opacity,
      transform: `scale(${scale})`,
      borderRadius: "50%",
      boxShadow: `0 0 ${80 * glow}px ${16 * glow}px rgba(201,214,180,${0.28 * glow}), 0 30px 80px rgba(0,0,0,0.35)`,
    }}
  >
    <Img src={staticFile(LOGO_SRC)} style={{ width: "100%", height: "100%", display: "block" }} />
  </div>
);
