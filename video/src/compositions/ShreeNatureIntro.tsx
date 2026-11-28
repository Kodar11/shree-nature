import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Finish, Sky } from "../components/Background";
import { loadBrandFonts } from "../components/Fonts";
import { Starfield } from "../components/Starfield";
import { Subtitles } from "../components/Subtitle";
import { CUES, s, SCENES } from "../data/script";
import { BrandEnding } from "../scenes/BrandEnding";
import { CosmicToNature } from "../scenes/CosmicToNature";
import { Hook } from "../scenes/Hook";
import { NakshatraIntro } from "../scenes/NakshatraIntro";
import { TreeStory } from "../scenes/TreeStory";

loadBrandFonts();

export type IntroProps = {
  /** Path inside public/, e.g. "audio/voiceover-01.wav". Null renders the music-only cut. */
  voiceover: string | null;
  music: string;
  showSubtitles: boolean;
};

export const defaultIntroProps: IntroProps = {
  voiceover: null,
  music: "audio/shree-nature-ambient-01.wav",
  showSubtitles: true,
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const ShreeNatureIntro: React.FC<IntroProps> = ({ voiceover, music, showSubtitles }) => {
  const frame = useCurrentFrame();

  // one continuous sky: night → dawn (earth) → softer dusk for the brand
  const dawn = interpolate(frame, [s(7), s(11), s(22.5), s(25)], [0, 1, 1, 0.55], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const starOpacity = interpolate(frame, [s(11), s(14), s(22.5), s(24.5)], [1, 0.25, 0.25, 0.9], clamp);
  const drift = interpolate(frame, [0, s(30)], [0, 260]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1F17" }}>
      <Sky dawn={dawn} />
      <Starfield opacity={starOpacity} drift={drift} />

      <Sequence from={SCENES.hook.from} durationInFrames={SCENES.hook.duration} name="1 · Hook">
        <Hook durationInFrames={SCENES.hook.duration} />
      </Sequence>
      <Sequence from={SCENES.nakshatraIntro.from} durationInFrames={SCENES.nakshatraIntro.duration} name="2 · What are Nakshatras">
        <NakshatraIntro durationInFrames={SCENES.nakshatraIntro.duration} />
      </Sequence>
      <Sequence from={SCENES.cosmicToNature.from} durationInFrames={SCENES.cosmicToNature.duration} name="3 · Stars to tree">
        <CosmicToNature durationInFrames={SCENES.cosmicToNature.duration} />
      </Sequence>
      <Sequence from={SCENES.treeStory.from} durationInFrames={SCENES.treeStory.duration} name="4 · Discover. Learn. Grow.">
        <TreeStory durationInFrames={SCENES.treeStory.duration} />
      </Sequence>
      <Sequence from={SCENES.brandEnding.from} durationInFrames={SCENES.brandEnding.duration} name="5 · Brand ending">
        <BrandEnding durationInFrames={SCENES.brandEnding.duration} />
      </Sequence>

      {showSubtitles ? <Subtitles cues={CUES} /> : null}
      <Finish />

      {/* Music ducks under a voiceover when one is supplied. */}
      <Audio src={staticFile(music)} volume={voiceover ? 0.32 : 1} />
      {voiceover ? <Audio src={staticFile(voiceover)} /> : null}
    </AbsoluteFill>
  );
};
