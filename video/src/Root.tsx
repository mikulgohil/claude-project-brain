import React from "react";
import { Composition, continueRender, delayRender } from "remotion";
import { ProjectBrainVideo, totalFrames } from "./Video";
import { fontsReady } from "./kit";

const FPS = 30;
const handle = delayRender("Loading Modern Era fonts");
fontsReady.then(() => continueRender(handle)).catch((e) => { console.error(e); continueRender(handle); });

export const RemotionRoot: React.FC = () => (
  <Composition id="ProjectBrain" component={ProjectBrainVideo} durationInFrames={totalFrames(FPS)} fps={FPS} width={1920} height={1080} />
);
