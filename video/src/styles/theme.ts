// Shree Nature video design system. Shared by every Reel in the Nakshatra series.

export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

export const COLORS = {
  forest: "#173D2D", // primary background
  cream: "#F5F2E8", // primary text, stars
  sage: "#A6B79A", // secondary text, leaves
  gold: "#B9A16B", // accents only — use sparingly
  charcoal: "#29352D", // deep shadows, ground
  night: "#0B1F17", // darkest sky tone (forest pushed towards black)
  leafLight: "#C9D6B4",
  leafDeep: "#5E7A55",
} as const;

export const FONTS = {
  serif: "'Cormorant Garamond', Georgia, serif",
  sans: "'Inter', 'Helvetica Neue', Arial, sans-serif",
} as const;

/**
 * Mobile-safe layout for 1080×1920 Reels / Shorts.
 * Instagram covers roughly the top 220 px (header) and the bottom 380 px
 * (caption, audio, buttons) and the right 150 px (like / comment / share).
 */
export const SAFE = {
  top: 240,
  bottom: 400,
  left: 90,
  right: 150,
  /** Headline band (top third). */
  headlineTop: 300,
  /** Baseline area for subtitles — above Instagram's caption overlay. */
  subtitleCenterY: 1450,
} as const;

/**
 * The five-star arc from the Shree Nature logo, as offsets from the logo
 * centre in units of the logo radius. Measured from public/brand assets so
 * an animated constellation can land exactly on the logo's own stars.
 */
export const BRAND_ARC: [number, number][] = [
  [-0.537, -0.41],
  [-0.334, -0.593],
  [0.011, -0.71],
  [0.37, -0.585],
  [0.547, -0.411],
];
