import React from "react";
import { AbsoluteFill, Sequence, Series, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import timing from "./timing.json";
import { C, FONT, LEAD, TAIL, SceneCtx } from "./kit";
import { SCENES } from "./scenes";

export const sceneFrames = (seconds: number, fps: number) => Math.ceil((LEAD + seconds + TAIL) * fps);
export const totalFrames = (fps: number) => timing.scenes.reduce((n, s) => n + sceneFrames(s.seconds, fps), 0);

const Captions: React.FC<{ captions: { text: string; start: number; end: number }[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - LEAD;
  const c = captions.find((x) => t >= x.start && t < x.end + 0.15);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: 1480, background: "rgba(0,0,0,0.86)", color: C.white, fontFamily: FONT, fontWeight: 500, fontSize: 34, lineHeight: 1.35, padding: "14px 28px", borderRadius: 12, textAlign: "center" }}>{c.text}</div>
    </div>
  );
};

const Chapter: React.FC<{ title: string; dark: boolean; dur: number }> = ({ title, dark, dur }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, dur], [0, 1], { extrapolateRight: "clamp" });
  return (
    <>
      <div style={{ position: "absolute", top: 44, left: 120, fontFamily: FONT, fontWeight: 500, fontSize: 24, color: dark ? C.g300 : C.g400 }}>Project Brain · {title}</div>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 6, width: `${p * 100}%`, background: dark ? C.white : C.cobalt }} />
    </>
  );
};

const Fade: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 10, dur - 10, dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const ProjectBrainVideo: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.white }}>
      <Series>
        {timing.scenes.map((s) => {
          const def = SCENES[s.id];
          if (!def) throw new Error(`no scene component for ${s.id}`);
          const dur = sceneFrames(s.seconds, fps);
          const Comp = def.Component;
          return (
            <Series.Sequence key={s.id} durationInFrames={dur} premountFor={fps}>
              <SceneCtx.Provider value={{ starts: s.captions.map((c) => c.start) }}>
                <Fade dur={dur}><Comp /></Fade>
                <Chapter title={def.title} dark={!!def.dark} dur={dur} />
                <Captions captions={s.captions} />
                <Sequence from={Math.round(LEAD * fps)} layout="none">
                  <Audio src={staticFile(s.audio)} />
                </Sequence>
              </SceneCtx.Provider>
            </Series.Sequence>
          );
        })}
      </Series>
      {timing.music ? <Audio src={staticFile("music.mp3")} volume={0.12} loop /> : null}
    </AbsoluteFill>
  );
};
