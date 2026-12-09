import React from "react";
import { AbsoluteFill, Img, Sequence, Series, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import timing from "./timing.json";
import { C, FONT, LEAD, M, T, TAIL, SceneCtx, Camera, Label, Reveal, useP } from "./kit";
import { SCENES } from "./scenes";

const COVER = 0; // v3 opens cold on the hook; the title lands in scene 2
const END = 4;
const XFADE = 10; // frames of overlap between scenes

export const sceneFrames = (seconds: number, fps: number): number => Math.ceil((LEAD + seconds + TAIL) * fps);
export const totalFrames = (fps: number): number =>
  Math.round((COVER + END) * fps) + timing.scenes.reduce((n, s) => n + sceneFrames(s.seconds, fps) - XFADE, 0) + XFADE;

const Captions: React.FC<{ captions: { text: string; start: number; end: number }[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - LEAD;
  const c = captions.find((x) => t >= x.start && t < x.end + 0.12);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: M, right: M, bottom: 88, display: "flex", justifyContent: "center" }}>
      <div style={{ background: C.black, color: C.white, fontFamily: FONT, fontWeight: 500, fontSize: 32, lineHeight: 1.33, padding: "14px 22px", textAlign: "center", maxWidth: 920 }}>{c.text}</div>
    </div>
  );
};

const FadeIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(frame, [0, XFADE], [0, 1], { extrapolateRight: "clamp" }) }}>{children}</AbsoluteFill>;
};

const Cover: React.FC = () => {
  const ring = useP(6, 30);
  const bar = useP(14, 26);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Img src={staticFile("logo-white.svg")} style={{ position: "absolute", left: M, top: 96, width: 260 }} />
      <svg width={W2} height={H2} style={{ position: "absolute", right: 0, top: 0 }} viewBox={`0 0 ${W2} ${H2}`}>
        <path d={`M ${W2} 0 L ${W2} ${384 * ring} A ${384 * ring} ${384 * ring} 0 0 1 ${W2 - 384 * ring} 0 Z`} fill={C.cobalt} />
      </svg>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 96, width: `${bar * 62}%`, background: C.white }} />
      <div style={{ position: "absolute", left: M, right: M, top: 560 }}>
        <Label color={C.g300} style={{ marginBottom: 24 }}>Training for delivery teams</Label>
        <Reveal text="Project Brain" at={10} size={T.display} color={C.white} />
        <Reveal text="Putting every Claude session in the room." at={26} size={T.sub} weight={500} color={C.g300} style={{ marginTop: 24, letterSpacing: "-0.01em" }} />
      </div>
    </AbsoluteFill>
  );
};
const W2 = 480;
const H2 = 480;

const EndCard: React.FC = () => {
  const p = useP(4, 24);
  return (
    <AbsoluteFill style={{ background: C.black, alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile("logo-white.svg")} style={{ width: 480, opacity: p, transform: `translateY(${(1 - p) * 24}px)` }} />
      <div style={{ marginTop: 72, opacity: useP(18, 20), fontFamily: FONT, fontSize: T.body, color: C.g300 }}>Try it: "Work on Harbourline website"</div>
    </AbsoluteFill>
  );
};

export const ProjectBrainVideo: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Series>
        {COVER > 0 ? <Series.Sequence durationInFrames={Math.round(COVER * fps)}><Cover /></Series.Sequence> : null}
        {timing.scenes.map((s) => {
          const def = SCENES[s.id];
          if (!def) throw new Error(`no scene component for ${s.id}`);
          const dur = sceneFrames(s.seconds, fps);
          const Comp = def.Component;
          return (
            <Series.Sequence key={s.id} durationInFrames={dur} offset={-XFADE} premountFor={fps}>
              <SceneCtx.Provider value={{ starts: s.captions.map((c) => c.start) }}>
                <FadeIn>
                  <Camera dur={dur}><Comp /></Camera>
                  <Captions captions={s.captions} />
                </FadeIn>
                <Sequence from={Math.round(LEAD * fps)} layout="none">
                  <Audio src={staticFile(s.audio)} />
                </Sequence>
              </SceneCtx.Provider>
            </Series.Sequence>
          );
        })}
        <Series.Sequence durationInFrames={Math.round(END * fps)}><EndCard /></Series.Sequence>
      </Series>
      {timing.music ? <Audio src={staticFile("music.mp3")} volume={0.12} loop /> : null}
    </AbsoluteFill>
  );
};
