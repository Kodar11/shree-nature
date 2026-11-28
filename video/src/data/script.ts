// Single source of truth for timing, narration and on-screen text of Intro #01.
// Every claim here is traced to Notion in output/shree-nature-intro-01-sources.md.

export const FPS = 30;
export const s = (seconds: number) => Math.round(seconds * FPS);

export const DURATION_IN_FRAMES = s(30);

/** Scene windows (frames). Neighbouring scenes overlap for cross-dissolves. */
export const SCENES = {
  hook: { from: 0, duration: s(3.6) },
  nakshatraIntro: { from: s(3.0), duration: s(5.6) },
  cosmicToNature: { from: s(8.0), duration: s(7.6) },
  treeStory: { from: s(15.0), duration: s(8.0) },
  brandEnding: { from: s(23.0), duration: s(7.0) },
} as const;

export type Cue = {
  start: number; // seconds
  end: number; // seconds
  text: string;
  /** Hide the burned-in subtitle when the same words are already on screen. */
  onScreen?: boolean;
};

/** Narration, split into readable subtitle cues (≤ 42 characters per line). */
export const CUES: Cue[] = [
  { start: 0.4, end: 3.0, text: "Indian tradition sees 27 Nakshatras\nin the night sky." },
  { start: 3.2, end: 5.7, text: "Together, they divide the moon's path\nacross the sky." },
  { start: 5.9, end: 7.7, text: "The one the moon was in\nwhen you were born" },
  { start: 7.7, end: 9.3, text: "is your birth Nakshatra." },
  { start: 9.8, end: 13.8, text: "Old panchangs and texts link\neach Nakshatra with a tree." },
  { start: 15.6, end: 18.4, text: "Find yours. Plant it." },
  { start: 18.6, end: 21.8, text: "Care for it. Watch it grow." },
  { start: 24.2, end: 28.6, text: "Shree Nature.\nDiscover your Nakshatra tree.", onScreen: true },
];

export const NARRATION = CUES.map((c) => c.text.replace(/\n/g, " ")).join(" ");

export const ON_SCREEN = {
  hook: ["27 Nakshatras.", "A tree for each."],
  intro: "What are Nakshatras?",
  cosmic: ["In tradition, each Nakshatra", "is linked with a tree."],
  cosmicNote: "as recorded in panchangs and old texts",
  tree: ["Discover.", "Learn.", "Grow."],
  cta: "Discover Your Nakshatra Tree",
} as const;
