// Brand tokens and motion primitives, v2 (4:5 portrait, 1080 x 1350).
// Horizontal brand: Modern Era; black, white, grays; Radiant Cobalt, Neon Petal, Fireburst as
// accents and full-field statements only. Square corners everywhere. 8px grid.
// Motion rules (iart-ai remotion-video + kinetic-typography skills): few words per beat, set large;
// ease-out enters (cubic-bezier(0.16, 1, 0.3, 1)); mask reveals; no chrome; nothing fully freezes.
import React, { createContext, useContext } from "react";
import { Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";

export const C = {
  white: "#FFFFFF", black: "#000000", g200: "#F5F5F5", g300: "#CFCDC8", g400: "#787779",
  g500: "#515152", g600: "#2F2D2E", g700: "#1E1E1E", cobalt: "#182FFF", petal: "#FF9AE9", fire: "#FF5722",
};
export const FONT = "Modern Era";
export const W = 1080;
export const H = 1350;
export const M = 80; // side margin
export const T = { display: 112, headline: 72, sub: 44, body: 36, label: 26, caption: 36 };
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const fontsReady = Promise.all(
  [["Regular", "400"], ["Medium", "500"], ["Bold", "700"], ["Black", "900"]].map(([n, w]) =>
    loadFont({ family: FONT, url: staticFile(`fonts/ModernEra-${n}.otf`), weight: w })),
);

export const LEAD = 0.6;
export const TAIL = 1.2;

interface SceneInfo { starts: number[] }
export const SceneCtx = createContext<SceneInfo>({ starts: [0] });

/** Frame (relative to the scene) at which spoken sentence i begins. */
export const useBeat = (i: number): number => {
  const { starts } = useContext(SceneCtx);
  const { fps } = useVideoConfig();
  const s = starts[Math.min(Math.max(i, 0), starts.length - 1)] ?? 0;
  return Math.round((LEAD + s) * fps);
};
export const useBeats = (n: number): number[] => {
  const { starts } = useContext(SceneCtx);
  const { fps } = useVideoConfig();
  return Array.from({ length: n }, (_, i) => Math.round((LEAD + (starts[Math.min(i, starts.length - 1)] ?? 0)) * fps));
};

/** 0..1 ease-out progress from frame `at` over `dur` frames. */
export const useP = (at: number, dur = 18): number => {
  const frame = useCurrentFrame();
  return interpolate(frame, [at, at + dur], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};
export const useSpring = (at: number): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping: 200, stiffness: 140, mass: 0.7 } });
};

interface InProps { at: number; from?: "up" | "down" | "left" | "right" | "none"; dist?: number; style?: React.CSSProperties; children: React.ReactNode }
export const In: React.FC<InProps> = ({ at, from = "up", dist = 40, style, children }) => {
  const p = useP(at);
  const d = (1 - p) * dist;
  const t = from === "up" ? `translateY(${d}px)` : from === "down" ? `translateY(${-d}px)` : from === "left" ? `translateX(${-d}px)` : from === "right" ? `translateX(${d}px)` : "none";
  return <div style={{ opacity: p, transform: t, ...style }}>{children}</div>;
};

/** Mask reveal, word by word: each word rises from behind its own baseline. */
interface RevealProps { text: string; at: number; size?: number; color?: string; weight?: number; style?: React.CSSProperties; stagger?: number }
export const Reveal: React.FC<RevealProps> = ({ text, at, size = T.headline, color = C.black, weight = 900, style, stagger = 3 }) => {
  const frame = useCurrentFrame();
  return (
    <div aria-label={text} style={{ fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.08, letterSpacing: "-0.03em", color, display: "flex", flexWrap: "wrap", columnGap: "0.24em", ...style }}>
      {text.split(" ").map((w, i) => {
        const y = interpolate(frame, [at + i * stagger, at + i * stagger + 16], [110, 0], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <span key={`${w}-${i}`} aria-hidden style={{ display: "inline-block", overflow: "hidden", paddingBottom: "0.08em" }}>
            <span style={{ display: "inline-block", transform: `translateY(${y}%)` }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

export const Label: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = C.g500, style }) => (
  <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: T.label, letterSpacing: "0.14em", textTransform: "uppercase", color, ...style }}>{children}</div>
);

export const Text: React.FC<{ children: React.ReactNode; color?: string; size?: number; weight?: number; style?: React.CSSProperties }> = ({ children, color = C.g600, size = T.body, weight = 400, style }) => (
  <div style={{ fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.33, color, ...style }}>{children}</div>
);

/** Square tag. */
export const Tag: React.FC<{ children: React.ReactNode; bg?: string; color?: string; style?: React.CSSProperties }> = ({ children, bg = C.black, color = C.white, style }) => (
  <span style={{ display: "inline-block", background: bg, color, fontFamily: FONT, fontWeight: 700, fontSize: 32, letterSpacing: "0.06em", textTransform: "uppercase", padding: "10px 18px", whiteSpace: "nowrap", ...style }}>{children}</span>
);

/** Square panel with a hairline frame. */
export const Panel: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; dark?: boolean }> = ({ children, style, dark }) => (
  <div style={{ background: dark ? C.black : C.white, color: dark ? C.white : C.black, border: `3px solid ${dark ? C.black : C.black}`, padding: "28px 32px", fontFamily: FONT, ...style }}>{children}</div>
);

/** Chat message, square, with speaker label. */
export const Msg: React.FC<{ me?: boolean; who?: string; at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ me, who, at, children, style }) => (
  <In at={at} from={me ? "right" : "left"} style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "86%", ...style }}>
    <div style={{ background: me ? C.black : C.white, color: me ? C.white : C.black, border: `3px solid ${C.black}`, padding: "22px 28px", fontFamily: FONT, fontSize: 38, lineHeight: 1.3 }}>
      {who ? <Label color={me ? C.g300 : C.g500} style={{ marginBottom: 8, fontSize: 22 }}>{who}</Label> : null}
      {children}
    </div>
  </In>
);

/** Claude as the intern: a Cobalt head and body, from the brand's circle-and-rectangle vocabulary. */
export const Intern: React.FC<{ size?: number; color?: string; badge?: boolean; style?: React.CSSProperties }> = ({ size = 72, color = C.cobalt, badge, style }) => (
  <div style={{ width: size, height: size * 1.5, position: "relative", ...style }}>
    <div style={{ position: "absolute", left: size * 0.22, top: 0, width: size * 0.56, height: size * 0.56, borderRadius: "50%", background: color }} />
    <div style={{ position: "absolute", left: 0, top: size * 0.66, width: size, height: size * 0.84, background: color }} />
    {badge ? <div style={{ position: "absolute", left: size * 0.58, top: size * 0.8, width: size * 0.26, height: size * 0.18, background: C.white }} /> : null}
  </div>
);

/**
 * The room: two mirrored lively-lines quarter rings (inner radius = half outer) form the arched roof,
 * over the rectangle. `draw` 0..1 draws it; `door` 0..1 opens a door in the base.
 */
export const Room: React.FC<{ w: number; draw?: number; door?: number; stroke?: string; fill?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w, draw = 1, door = 0, stroke = C.black, fill = "transparent", style, children }) => {
  const R = w / 2; // outer radius of the quarter ring
  const ring = R / 2; // ring thickness = inner radius
  const baseH = w * 0.62;
  const h = R + baseH;
  const sw = 6;
  return (
    <div style={{ position: "relative", width: w, height: h, ...style }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={`M ${sw} ${R} A ${R - sw} ${R - sw} 0 0 1 ${w - sw} ${R} L ${w - ring} ${R} A ${ring} ${ring} 0 0 0 ${ring} ${R} Z`} fill={stroke} opacity={draw} />
        <rect x={sw / 2} y={R} width={w - sw} height={baseH - sw / 2} fill={fill} stroke={stroke} strokeWidth={sw} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
        {door > 0 ? <rect x={w / 2 - 70} y={h - 150 * door} width={140} height={150 * door} fill={C.white} /> : null}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: R, height: baseH, padding: 28, opacity: draw }}>{children}</div>
    </div>
  );
};

/** A slow camera push so no beat ever freezes. */
export const Camera: React.FC<{ dur: number; children: React.ReactNode; from?: number; to?: number }> = ({ dur, children, from = 1, to = 1.035 }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, dur], [from, to], { extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", inset: 0, transform: `scale(${s})`, transformOrigin: "50% 45%" }}>{children}</div>;
};

/** Full-frame colour field that wipes away upward at `at`, revealing what is underneath. */
export const Wipe: React.FC<{ at: number; color: string; children?: React.ReactNode }> = ({ at, color, children }) => {
  const p = useP(at, 20);
  return (
    <div style={{ position: "absolute", inset: 0, background: color, transform: `translateY(${-p * 100}%)`, padding: M, display: "flex", flexDirection: "column", justifyContent: "center" }}>{children}</div>
  );
};

export const Stage: React.FC<{ bg?: string; children: React.ReactNode }> = ({ bg = C.white, children }) => (
  <div style={{ position: "absolute", inset: 0, background: bg }}>
    <div style={{ position: "absolute", left: M, right: M, top: 96, bottom: 260, display: "flex", flexDirection: "column" }}>{children}</div>
  </div>
);
