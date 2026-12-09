// v3 launch-film kit: realistic app windows (browser, desktop, terminal, repo), a chat that types
// in its input bar, sends, and streams answers, plus a small 3D camera rig.
// App windows keep a real app's rounded corners so they read as software; brand graphics
// (type, tags, statements) stay square per the Horizontal brand.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, EASE, FONT } from "./kit";

export const MONO = "Menlo, 'SF Mono', Monaco, monospace";
export const SHADOW = "0 2px 6px rgba(0,0,0,0.08), 0 12px 24px rgba(30,30,30,0.10), 0 40px 80px rgba(30,30,30,0.18)";
const FPS = 30;

/** Keyframed value with the house ease, clamped at both ends. */
export const kf = (frame: number, at: number[], v: number[]): number =>
  interpolate(frame, at, v, { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const typeFrames = (text: string, cps = 32): number => Math.ceil((text.length * FPS) / cps);

// ---- 3D -------------------------------------------------------------------------------------
export interface Cam { x?: number; y?: number; z?: number; rx?: number; ry?: number }
/** Perspective space centred on the frame; children are placed with <Place>. */
export const Space: React.FC<{ cam?: Cam; persp?: number; cy?: string; children: React.ReactNode }> = ({ cam = {}, persp = 2400, cy = "44%", children }) => (
  <div style={{ position: "absolute", inset: 0, perspective: persp, perspectiveOrigin: `50% ${cy}`, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: "50%", top: cy, transformStyle: "preserve-3d", transform: `translate3d(${cam.x ?? 0}px, ${cam.y ?? 0}px, ${cam.z ?? 0}px) rotateX(${cam.rx ?? 0}deg) rotateY(${cam.ry ?? 0}deg)` }}>
      {children}
    </div>
  </div>
);
export interface PlaceProps { x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; s?: number; o?: number; children: React.ReactNode }
export const Place: React.FC<PlaceProps> = ({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, o = 1, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, opacity: o, transformStyle: "preserve-3d", transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) translate(-50%, -50%) scale(${s})` }}>
    {children}
  </div>
);

// ---- Windows --------------------------------------------------------------------------------
type Kind = "web" | "desktop" | "terminal" | "repo";
export interface WinProps { kind: Kind; title: string; w: number; h: number; children?: React.ReactNode; tag?: string; dim?: number }
export const Win: React.FC<WinProps> = ({ kind, title, w, h, children, tag, dim = 0 }) => {
  const dark = kind === "terminal";
  const bar = 56;
  return (
    <div style={{ width: w, height: h, background: dark ? C.g700 : C.white, borderRadius: 18, border: `1px solid ${dark ? C.g600 : C.g300}`, boxShadow: SHADOW, overflow: "hidden", position: "relative", fontFamily: FONT }}>
      <div style={{ height: bar, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", borderBottom: `1px solid ${dark ? C.g600 : C.g200}`, background: dark ? C.g700 : C.white }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 13, height: 13, borderRadius: 7, background: dark ? C.g500 : C.g300 }} />)}
        {kind === "web" || kind === "repo" ? (
          <div style={{ marginLeft: 16, flex: 1, height: 32, borderRadius: 8, background: C.g200, display: "flex", alignItems: "center", padding: "0 14px", fontSize: 19, color: C.g500 }}>{title}</div>
        ) : (
          <div style={{ flex: 1, textAlign: "center", fontSize: 19, fontWeight: 500, color: dark ? C.g300 : C.g500, marginRight: 60 }}>{title}</div>
        )}
        {tag ? <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: C.white, background: C.black, padding: "6px 10px" }}>{tag}</div> : null}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: bar, bottom: 0 }}>{children}</div>
      {dim > 0 ? <div style={{ position: "absolute", inset: 0, background: C.g200, opacity: dim }} /> : null}
    </div>
  );
};

// ---- Text motion ----------------------------------------------------------------------------
/** Words appear one by one; hidden words keep their space so nothing reflows. */
export const Stream: React.FC<{ text: string; at: number; wps?: number; style?: React.CSSProperties }> = ({ text, at, wps = 9, style }) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  const n = Math.floor(((frame - at) * wps) / FPS);
  return (
    <span style={style}>
      {words.map((w, i) => <span key={i} style={{ opacity: i < n ? 1 : i === n ? 0.35 : 0 }}>{w}{i < words.length - 1 ? " " : ""}</span>)}
    </span>
  );
};

export const Caret: React.FC<{ color?: string; h?: number }> = ({ color = C.black, h = 1 }) => {
  const frame = useCurrentFrame();
  return <span style={{ display: "inline-block", width: 3, height: `${h}em`, marginLeft: 2, verticalAlign: "-0.15em", background: color, opacity: Math.floor(frame / 9) % 2 ? 0 : 1 }} />;
};

export const Typed: React.FC<{ text: string; at: number; cps?: number; caret?: boolean; color?: string }> = ({ text, at, cps = 32, caret = true, color }) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor(((frame - at) * cps) / FPS)));
  const typing = frame >= at && frame < at + typeFrames(text, cps) + 18;
  return <span>{text.slice(0, n)}{caret && typing ? <Caret color={color} /> : null}</span>;
};

/** Smoothly opens its own height, so earlier messages slide up like a real chat. */
export const Grow: React.FC<{ at: number; children: React.ReactNode; max?: number }> = ({ at, children, max = 900 }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const p = kf(frame, [at, at + 14], [0, 1]);
  return <div style={{ maxHeight: p * max, opacity: p, overflow: "hidden", flexShrink: 0 }}>{children}</div>;
};

export const SourceChip: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 21 }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 10, border: `1px solid ${C.g300}`, background: C.white, borderRadius: 999, padding: "7px 16px", fontSize: size, color: C.g600, fontWeight: 500 }}>
    <span style={{ width: size * 0.6, height: size * 0.78, border: `2px solid ${C.cobalt}`, borderRadius: 2 }} />
    {children}
  </span>
);

// ---- Chat -----------------------------------------------------------------------------------
export interface Msg { me?: boolean; at: number; text?: string; node?: React.ReactNode; cps?: number; chip?: string; wps?: number }
/** A Claude chat: user messages type in the input bar, then send; Claude's stream in. */
export const Chat: React.FC<{ msgs: Msg[]; font?: number; pad?: number; input?: boolean }> = ({ msgs, font = 28, pad = 28, input = true }) => {
  const frame = useCurrentFrame();
  const sendAt = (m: Msg): number => m.at + typeFrames(m.text ?? "", m.cps) + 8;
  const typing = msgs.find((m) => m.me && frame >= m.at && frame < sendAt(m));
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", fontSize: font, lineHeight: 1.38, color: C.black }}>
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: font * 0.8, padding: `${pad}px ${pad}px ${pad * 0.6}px`, position: "relative", WebkitMaskImage: "linear-gradient(to bottom, transparent 0, black 64px)", maskImage: "linear-gradient(to bottom, transparent 0, black 64px)" }}>
        {msgs.map((m, i) => m.me ? (
          <Grow key={i} at={sendAt(m)}>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <div style={{ background: C.g200, borderRadius: font * 0.7, padding: `${font * 0.5}px ${font * 0.75}px`, maxWidth: "82%" }}>{m.text}</div>
            </div>
          </Grow>
        ) : (
          <Grow key={i} at={m.at}>
            <div style={{ display: "flex", gap: font * 0.5 }}>
              <div style={{ width: font * 0.7, height: font * 0.7, background: C.cobalt, marginTop: font * 0.3, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                {m.node ?? <Stream text={m.text ?? ""} at={m.at} wps={m.wps} />}
                {m.chip ? <div style={{ marginTop: font * 0.45, opacity: kf(frame, [m.at + 24, m.at + 36], [0, 1]) }}><SourceChip size={font * 0.75}>{m.chip}</SourceChip></div> : null}
              </div>
            </div>
          </Grow>
        ))}
      </div>
      {input ? (
        <div style={{ margin: `0 ${pad}px ${pad}px`, minHeight: font * 2.2, border: `1px solid ${C.g300}`, borderRadius: font * 0.7, display: "flex", alignItems: "center", padding: `0 ${font * 0.7}px`, color: typing ? C.black : C.g400 }}>
          {typing ? <Typed text={typing.text ?? ""} at={typing.at} cps={typing.cps} /> : "Reply to Claude"}
        </div>
      ) : null}
    </div>
  );
};

/** Pointer that glides to a target and clicks. */
export const Pointer: React.FC<{ from: [number, number]; to: [number, number]; at: number; click: number }> = ({ from, to, at, click }) => {
  const frame = useCurrentFrame();
  const x = kf(frame, [at, click - 4], [from[0], to[0]]);
  const y = kf(frame, [at, click - 4], [from[1], to[1]]);
  const s = interpolate(frame, [click - 2, click + 2, click + 8], [1, 0.82, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (frame < at) return null;
  return (
    <svg width="44" height="52" viewBox="0 0 22 26" style={{ position: "absolute", left: x, top: y, transform: `scale(${s})`, transformOrigin: "0 0", filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.25))" }}>
      <path d="M1 1 L1 20 L6 15.5 L9.5 24 L13 22.5 L9.6 14.4 L16 14 Z" fill={C.black} stroke={C.white} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
};
