// Shared brand tokens and animation primitives. Horizontal brand: Modern Era, black, white,
// grays; Radiant Cobalt, Neon Petal and Fireburst as accents only. No other colours.
import React, { createContext, useContext } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";

export const C = {
  white: "#FFFFFF", black: "#000000", g200: "#F5F5F5", g300: "#CFCDC8", g400: "#787779",
  g500: "#515152", g600: "#2F2D2E", g700: "#1E1E1E", cobalt: "#182FFF", petal: "#FF9AE9", fire: "#FF5722",
};
export const FONT = "Modern Era";

export const fontsReady = Promise.all(
  [["Regular", "400"], ["Medium", "500"], ["Bold", "700"], ["Black", "900"]].map(([n, w]) =>
    loadFont({ family: FONT, url: staticFile(`fonts/ModernEra-${n}.otf`), weight: w })),
);

// Lead-in before the narration starts, and the pause after it, in seconds.
export const LEAD = 0.7;
export const TAIL = 1.6;

type SceneInfo = { starts: number[] };
export const SceneCtx = createContext<SceneInfo>({ starts: [0] });

/** Frame at which spoken sentence i of this scene begins (relative to the scene). */
export const useBeat = (i: number) => {
  const { starts } = useContext(SceneCtx);
  const { fps } = useVideoConfig();
  const s = starts[Math.min(Math.max(i, 0), starts.length - 1)] ?? 0;
  return Math.round((LEAD + s) * fps);
};

/** 0 to 1 spring that starts at frame `at`. */
export const useIn = (at: number, damping = 18) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping, stiffness: 110, mass: 0.9 } });
};

export const Appear: React.FC<{ at: number; from?: "up" | "left" | "right" | "scale"; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, from = "up", style, children }) => {
  const p = useIn(at);
  const d = 1 - p;
  const t = from === "up" ? `translateY(${d * 28}px)` : from === "left" ? `translateX(${-d * 48}px)` : from === "right" ? `translateX(${d * 48}px)` : `scale(${0.92 + p * 0.08})`;
  return <div style={{ opacity: p, transform: t, ...style }}>{children}</div>;
};

/** A line that draws itself (SVG path) from frame `at` over `dur` frames. */
export const Draw: React.FC<{ d: string; at: number; dur?: number; stroke: string; width?: number; dash?: boolean }> = ({ d, at, dur = 36, stroke, width = 14, dash }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={dash ? "0.012 0.02" : "1 1"} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} />;
};

export const Title: React.FC<{ children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties }> = ({ children, color = C.black, size = 76, style }) => (
  <h1 style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.08, letterSpacing: "-0.03em", color, margin: 0, ...style }}>{children}</h1>
);

export const Body: React.FC<{ children: React.ReactNode; color?: string; size?: number; weight?: number; style?: React.CSSProperties }> = ({ children, color = C.g600, size = 34, weight = 400, style }) => (
  <p style={{ fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.35, color, margin: 0, ...style }}>{children}</p>
);

export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; accent?: string }> = ({ children, style, accent }) => (
  <div style={{ background: C.white, border: `2px solid ${C.g300}`, borderTop: accent ? `10px solid ${accent}` : `2px solid ${C.g300}`, borderRadius: 16, padding: "28px 32px", fontFamily: FONT, ...style }}>{children}</div>
);

export const Chip: React.FC<{ children: React.ReactNode; bg?: string; color?: string; style?: React.CSSProperties }> = ({ children, bg = C.g200, color = C.black, style }) => (
  <span style={{ display: "inline-block", background: bg, color, fontFamily: FONT, fontWeight: 500, fontSize: 26, padding: "8px 18px", borderRadius: 999, whiteSpace: "nowrap", ...style }}>{children}</span>
);

export const Bubble: React.FC<{ me?: boolean; children: React.ReactNode; at: number; label?: string }> = ({ me, children, at, label }) => (
  <Appear at={at} from={me ? "right" : "left"} style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "78%" }}>
    <div style={{ background: me ? C.cobalt : C.white, color: me ? C.white : C.black, border: me ? "none" : `2px solid ${C.g300}`, borderRadius: 24, borderBottomRightRadius: me ? 6 : 24, borderBottomLeftRadius: me ? 24 : 6, padding: "20px 28px", fontFamily: FONT, fontSize: 30, fontWeight: me ? 500 : 400, lineHeight: 1.35 }}>
      {label ? <div style={{ fontSize: 22, color: C.g400, marginBottom: 6, fontWeight: 500 }}>{label}</div> : null}
      {children}
    </div>
  </Appear>
);

export const Page: React.FC<{ bg?: string; children: React.ReactNode; pad?: string }> = ({ bg = C.white, children, pad = "110px 120px 190px" }) => (
  <div style={{ position: "absolute", inset: 0, background: bg, padding: pad, display: "flex", flexDirection: "column" }}>{children}</div>
);
