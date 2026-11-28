import React from "react";
import { Composition, Still } from "remotion";
import { Cover } from "./compositions/Cover";
import { defaultIntroProps, ShreeNatureIntro } from "./compositions/ShreeNatureIntro";
import { DURATION_IN_FRAMES } from "./data/script";
import { VIDEO } from "./styles/theme";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="ShreeNatureIntro"
      component={ShreeNatureIntro}
      durationInFrames={DURATION_IN_FRAMES}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
      defaultProps={defaultIntroProps}
    />
    <Still id="ShreeNatureIntroCover" component={Cover} width={VIDEO.width} height={VIDEO.height} />
  </>
);
