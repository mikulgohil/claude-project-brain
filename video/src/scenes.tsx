// v3 scenes: a product launch film. Realistic Claude windows in 3D, real typing and streaming
// answers. The voice talks to the viewer; the picture shows the product working.
// Running examples come from the demo brain: decision 0021 (contact form consent) and CR-0004.
import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, M, T, In, Reveal, Tag, useBeats } from "./kit";
import { Chat, Grow, MONO, Place, SourceChip, Space, Stream, Typed, Win, kf, typeFrames } from "./ui";

interface SceneDef { Component: React.FC }
const S = 30; // frames per second

const Ground: React.FC<{ bg?: string; children: React.ReactNode }> = ({ bg = C.g200, children }) => (
  <div style={{ position: "absolute", inset: 0, background: bg, fontFamily: FONT }}>{children}</div>
);
const Head: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 96 }) => (
  <div style={{ position: "absolute", left: M, right: M, top, zIndex: 5 }}>{children}</div>
);

// 1 hook: five chats, one question, five answers ------------------------------------------------
const Q = "Is the newsletter box on the contact form ticked by default?";
const FIVE: [string, string][] = [
  ["PM", "Yes, it's ticked by default."],
  ["Developer", "No. It has to start unticked."],
  ["QA", "Ticked, but only for EU visitors."],
  ["Designer", "I'd check with the legal team."],
  ["BA", "I don't have that information."],
];
const CARD_W = 1000, CARD_H = 192;
const FAN = (i: number): { x: number; y: number } => ({ x: i % 2 ? 20 : -20, y: -250 + i * 166 });
const fanAsk = (i: number, b0: number): number => b0 + 6 + i * 6;
const fanAnswer = (i: number, b0: number): number => fanAsk(i, b0) + typeFrames(Q, 50) + 14 + i * 8;

/** One person's Claude chat, cut down to the question and its answer so all five read at once. */
const AnswerCard: React.FC<{ who: string; i: number; b0: number; answer: string; dim?: number }> = ({ who, i, b0, answer, dim = 0 }) => (
  <Win kind="web" title="claude.ai" tag={who} w={CARD_W} h={CARD_H} dim={dim}>
    <div style={{ padding: "14px 30px", display: "grid", gap: 6 }}>
      <div style={{ fontSize: 25, color: C.g500, whiteSpace: "nowrap" }}><Typed text={Q} at={fanAsk(i, b0)} cps={50} /></div>
      <div style={{ display: "flex", gap: 16, alignItems: "baseline", fontSize: 40, fontWeight: 500 }}>
        <span style={{ width: 18, height: 18, background: C.cobalt, flexShrink: 0, opacity: useCurrentFrame() >= fanAnswer(i, b0) ? 1 : 0 }} />
        <Stream text={answer} at={fanAnswer(i, b0)} wps={10} />
      </div>
    </div>
  </Win>
);

const Hook: React.FC = () => {
  const b = useBeats(3);
  const frame = useCurrentFrame();
  const dim = kf(frame, [b[2], b[2] + 24], [0, 0.55]);
  const frags: [string, number, number][] = [["Last week's call", 0, 420], ["A decision in an inbox", 42, 640], ["Why the design looks this way", 90, 860]];
  return (
    <Ground>
      <Space cam={{ rx: 8, ry: kf(frame, [0, 17 * S], [-12, 8]), z: kf(frame, [0, 17 * S], [-40, 40]) }} cy="50%">
        {FIVE.map(([who, a], i) => {
          const p = FAN(i);
          const at = fanAsk(i, b[0]) - 4;
          return (
            <Place key={who} x={p.x} y={p.y + kf(frame, [at, at + 16], [40, 0])} o={kf(frame, [at, at + 12], [0, 1])}>
              <AnswerCard who={who} i={i} b0={b[0]} answer={a} dim={dim} />
            </Place>
          );
        })}
      </Space>
      <Head>
        <Reveal text="Same question." at={b[0] + 10} size={64} />
        <Reveal text="Five answers." at={b[1] - 6} size={64} color={C.cobalt} />
      </Head>
      {frags.map(([t, d, y]) => {
        const at = b[2] + d;
        const o = kf(frame, [at, at + 10, at + 70, at + 100], [0, 1, 1, 0]);
        const x = kf(frame, [at, at + 100], [80, 200]);
        const blur = kf(frame, [at + 60, at + 100], [0, 10]);
        return (
          <div key={t} style={{ position: "absolute", left: x, top: y, opacity: o, filter: `blur(${blur}px)`, zIndex: 6 }}>
            <Tag bg={C.black} style={{ fontSize: 34 }}>{t}</Tag>
          </div>
        );
      })}
    </Ground>
  );
};

// 2 one-memory: the five collapse into one, and the answer has a source ------------------------
const OneMemory: React.FC = () => {
  const b = useBeats(3);
  const frame = useCurrentFrame();
  const p = kf(frame, [b[0] + 4, b[0] + 34], [0, 1]);
  const rise = kf(frame, [b[0] + 26, b[0] + 50], [0, 1]);
  const NEW = "No. It starts unticked, with the legal team's approved consent sentence.";
  return (
    <Ground>
      <Space cam={{ rx: kf(frame, [0, 60], [8, 2]), ry: kf(frame, [0, 60], [8, 0]) }} cy="50%">
        {FIVE.map(([who, a], i) => {
          const f = FAN(i);
          return (
            <Place key={who} x={f.x * (1 - p)} y={f.y * (1 - p) + 140 * p} z={-i * 30 * p} s={1 - 0.08 * p} o={1 - rise}>
              <AnswerCard who={who} i={i} b0={-400} answer={a} dim={0.45 * (1 - p)} />
            </Place>
          );
        })}
        <Place y={70} s={0.92 + 0.08 * rise} o={rise}>
          <Win kind="web" title="claude.ai" tag="Everyone" w={1000} h={kf(frame, [b[1] + 10, b[1] + 30], [360, 640])}>
            <Chat font={38} pad={38} msgs={[
              { me: true, at: -400, text: Q },
              { at: b[1] + 14, wps: 12, node: <><Stream text={NEW} at={b[1] + 14} wps={12} /><div style={{ marginTop: 14, opacity: kf(frame, [b[2], b[2] + 12], [0, 1]), transform: `translateY(${kf(frame, [b[2], b[2] + 12], [10, 0])}px)` }}><span style={{ display: "inline-block", background: C.petal, color: C.black, fontWeight: 700, fontSize: 32, padding: "14px 24px", transform: `scale(${kf(frame, [b[2] + 12, b[2] + 20, b[2] + 30], [1, 1.06, 1])})` }}>Source: decision 0021, approved 2 Dec</span></div></> },
            ]} />
          </Win>
        </Place>
      </Space>
      <Head>
        <Reveal text="Project Brain" at={b[0] + 4} size={T.display} />
        <In at={b[1]} style={{ marginTop: 16 }}><div style={{ fontSize: T.sub, fontWeight: 500, color: C.g500 }}>One shared memory for every Claude.</div></In>
      </Head>
    </Ground>
  );
};

// 3 how-it-works: plain files in the repo, read by every Claude app -----------------------------
const TREE: [string, string, number][] = [
  ["src/", "the code", 0.1],
  ["docs/", "the project brain", 1.6],
  ["decisions/", "0021-contact-form-consent.md", 6.2],
  ["business-rules/", "forms.md, content.md", 7.2],
  ["delivery/raid-log.md", "risks", 8.0],
  ["delivery/approvals.md", "client sign-offs", 8.6],
  ["components/", "a card for every component", 9.8],
];
const APPS: { kind: "web" | "desktop" | "terminal"; title: string; label: string; x: number; ry: number; d: number }[] = [
  { kind: "web", title: "claude.ai", label: "Browser", x: -290, ry: 26, d: 2.2 },
  { kind: "terminal", title: "Claude Code", label: "Claude Code", x: 290, ry: -26, d: 4.6 },
  { kind: "desktop", title: "Claude", label: "Desktop", x: 0, ry: 0, d: 3.4 },
];
const HowItWorks: React.FC = () => {
  const b = useBeats(3);
  const frame = useCurrentFrame();
  const shrink = kf(frame, [b[1], b[1] + 30], [0, 1]);
  const lit = TREE.filter(([, , t]) => frame >= b[0] + t * S).length - 1;
  return (
    <Ground>
      <Space cam={{ rx: 4, ry: kf(frame, [0, 22 * S], [-8, 6]) }} cy="50%">
        <Place y={70 + 170 * shrink} z={-120 * shrink} s={1 - 0.45 * shrink}>
          <Win kind="repo" title="github.com/harbourline/harbourline-website" w={900} h={700}>
            <div style={{ padding: "34px 40px", fontSize: 34, display: "grid", gap: 18 }}>
              {TREE.map(([name, note, t], i) => (
                <Grow key={name} at={b[0] + Math.round(t * S)}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 18, paddingLeft: i > 1 ? 44 : 0, borderLeft: `6px solid ${i === lit ? C.cobalt : "transparent"}`, paddingBlock: 6, marginLeft: -16, paddingInlineStart: (i > 1 ? 44 : 0) + 12 }}>
                    <span style={{ fontFamily: MONO, fontSize: 32, fontWeight: 700, color: i === 0 ? C.g400 : C.black }}>{name}</span>
                    <span style={{ fontSize: 27, color: i === lit ? C.cobalt : C.g500 }}>{note}</span>
                  </div>
                </Grow>
              ))}
            </div>
          </Win>
        </Place>
        {APPS.map((a) => {
          const at = b[1] + Math.round(a.d * S) - 40;
          const o = kf(frame, [at, at + 16], [0, 1]);
          return (
            <Place key={a.label} x={a.x} y={kf(frame, [at, at + 24], [-60, -130])} z={a.x === 0 ? 80 : -260} ry={a.ry} o={o}>
              <div style={{ outline: `4px solid ${C.cobalt}`, outlineOffset: 6, borderRadius: 22 }}>
                <Win kind={a.kind} title={a.title} w={560} h={330}>
                  <div style={{ padding: 28, fontFamily: a.kind === "terminal" ? MONO : FONT, fontSize: a.kind === "terminal" ? 26 : 30, color: a.kind === "terminal" ? C.g300 : C.black, lineHeight: 1.4 }}>
                    {a.kind === "terminal" ? <>{"> work on harbourline"}<br /><span style={{ color: C.white }}>brain: harbourline-website</span></> : <><span style={{ color: C.cobalt, fontWeight: 700 }}>Working on: Harbourline website</span><br />Reading the project brain</>}
                  </div>
                </Win>
              </div>
              <div style={{ textAlign: "center", marginTop: 26 }}><Tag>{a.label}</Tag></div>
            </Place>
          );
        })}
      </Space>
      <Head>
        <Reveal text="Plain files. One repo." at={b[0] + 10} size={T.headline} />
        <div style={{ opacity: kf(frame, [b[2], b[2] + 10], [0, 1]) }}><Reveal text="No install. No git." at={b[2]} size={T.headline} color={C.cobalt} /></div>
      </Head>
    </Ground>
  );
};

// 4 ask: name the project, ask, and see a sourced answer or an honest gap ------------------------
const Ask: React.FC = () => {
  const b = useBeats(4);
  const frame = useCurrentFrame();
  const q2 = "Which change requests are open?";
  const q3 = "Who signs off analytics for the client?";
  const q3at = b[3] + 6;
  return (
    <Ground>
      <Space cam={{ rx: kf(frame, [0, 14 * S], [5, 0]), ry: kf(frame, [0, 14 * S], [-7, 3]), z: kf(frame, [0, 14 * S], [0, 50]) }} cy="47%">
        <Place>
          <Win kind="web" title="claude.ai" w={1000} h={kf(frame, [b[1], b[1] + 20, b[2] + 50, b[2] + 70, b[3] + 50, b[3] + 70], [380, 560, 560, 820, 820, 900])}>
            <Chat font={36} pad={36} msgs={[
              { me: true, at: b[0] + 4, text: "Work on Harbourline website", cps: 34 },
              { at: b[1], node: <><span style={{ background: C.cobalt, color: C.white, padding: "2px 10px", fontWeight: 700 }}>Working on: Harbourline website (Harbourline)</span><br /><Stream text="What do you need?" at={b[1] + 14} /></> },
              { me: true, at: b[2] - 4, text: q2, cps: 52 },
              { at: b[2] + typeFrames(q2, 52) + 14, text: "One. CR-0004, a countdown timer on campaign pages, waiting for estimate approval.", chip: "change-requests/CR-0004.md", wps: 14 },
              { me: true, at: q3at, text: q3, cps: 52 },
              { at: q3at + typeFrames(q3, 52) + 16, node: <><span style={{ display: "inline-block", background: C.fire, color: C.black, fontWeight: 700, fontSize: 42, padding: "8px 18px" }}>Not in the project brain yet.</span><br /><Stream text="Nobody has recorded it. Ask your delivery manager." at={q3at + typeFrames(q3, 52) + 30} wps={12} /></> },
            ]} />
          </Win>
        </Place>
      </Space>
    </Ground>
  );
};

// 5 capture: tell Claude, check the exact words, say yes, a person approves, every Claude knows ---
const CaptureCard: React.FC<{ at: number; yes: number }> = ({ at, yes }) => {
  const frame = useCurrentFrame();
  const pressed = frame >= yes;
  return (
    <div>
      <Stream text="Here's the change. Nothing is saved until you say yes." at={at} wps={12} />
      <div style={{ marginTop: 18, border: `1px solid ${C.g300}`, borderRadius: 16, padding: "20px 24px", fontSize: 25, opacity: kf(frame, [at + 20, at + 32], [0, 1]) }}>
        <div style={{ fontWeight: 700 }}>CR-0004 Countdown timer on campaign pages</div>
        <div style={{ marginTop: 10, display: "flex", gap: 12, alignItems: "center" }}>Status: <span style={{ color: C.g400, textDecoration: "line-through" }}>proposed</span><span style={{ color: C.cobalt, fontWeight: 700 }}>approved</span></div>
        <div style={{ marginTop: 6, color: C.g600 }}>approvals.md: new row, 9 Dec, client marketing lead</div>
        <div style={{ marginTop: 18, display: "flex", gap: 14, alignItems: "center" }}>
          <span style={{ background: pressed ? C.black : C.cobalt, color: C.white, borderRadius: 10, padding: "10px 22px", fontWeight: 700, transform: `scale(${kf(frame, [yes - 3, yes, yes + 6], [1, 0.92, 1])})`, display: "inline-block" }}>{pressed ? "Filed" : "Yes, file it"}</span>
          <span style={{ border: `1px solid ${C.g300}`, borderRadius: 10, padding: "10px 22px" }}>Change</span>
          {pressed ? <span style={{ color: C.g500, opacity: kf(frame, [yes + 6, yes + 16], [0, 1]) }}>Jira HBL-214</span> : null}
        </div>
      </div>
    </div>
  );
};
const Capture: React.FC = () => {
  const b = useBeats(4);
  const frame = useCurrentFrame();
  const back = kf(frame, [b[2] - 6, b[2] + 24], [0, 1]);
  const approved = frame >= b[2] + 46;
  const merged = frame >= b[3] + 4;
  const said = "Capture: the client approved the countdown estimate on today's call.";
  return (
    <Ground>
      <Space cam={{ rx: 3, ry: kf(frame, [0, 16 * S], [-6, 6]) }} cy="50%">
        <Place y={-40 - 170 * back} z={-460 * back} o={(1 - 0.6 * back) * (1 - kf(frame, [b[3] + 6, b[3] + 20], [0, 1]))}>
          <Win kind="desktop" title="Claude" w={1000} h={kf(frame, [b[1], b[1] + 24], [360, 800])}>
            <Chat font={33} pad={34} msgs={[
              { me: true, at: b[0] + 2, text: said, cps: 48 },
              { at: b[1], node: <CaptureCard at={b[1]} yes={b[1] + 128} /> },
            ]} />
          </Win>
        </Place>
        <Place y={kf(frame, [b[2], b[2] + 24], [900, 150])} z={80}>
          <Win kind="web" title="github.com/harbourline/harbourline-website/pull/57" w={900} h={470}>
            <div style={{ padding: "28px 34px", fontSize: 26, display: "grid", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ fontSize: 34, fontWeight: 700 }}>Brain update: CR-0004 approved</div>
                <span style={{ background: merged ? C.black : C.g200, color: merged ? C.white : C.g600, borderRadius: 999, padding: "6px 18px", fontWeight: 700, fontSize: 22 }}>{merged ? "Merged" : "Open"}</span>
              </div>
              <div style={{ color: C.g500, fontFamily: MONO, fontSize: 22 }}>change-requests/CR-0004.md<br />delivery/approvals.md</div>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 8, borderTop: `1px solid ${C.g200}`, paddingTop: 18 }}>
                <div style={{ width: 52, height: 52, borderRadius: 26, background: C.g600, color: C.white, display: "grid", placeItems: "center", fontWeight: 700, fontSize: 20 }}>TL</div>
                <div style={{ flex: 1 }}>Tech lead</div>
                <span style={{ background: approved ? C.cobalt : C.g200, color: approved ? C.white : C.g600, borderRadius: 999, padding: "8px 20px", fontWeight: 700, fontSize: 22 }}>{approved ? "Approved" : "Reviewing"}</span>
              </div>
            </div>
          </Win>
        </Place>
        {[[-235, -420], [235, -420], [-235, -215], [235, -215]].map(([x, y], i) => {
          const at = b[3] + 24 + i * 7;
          return (
            <Place key={i} x={x} y={y} z={20} s={kf(frame, [at, at + 14], [0.6, 1])} o={kf(frame, [at, at + 10], [0, 1])}>
              <Win kind={(["web", "desktop", "terminal", "web"] as const)[i]} title={["claude.ai", "Claude", "Claude Code", "claude.ai"][i]} w={440} h={180}>
                <div style={{ padding: "18px 24px", fontSize: 28, lineHeight: 1.35, color: i === 2 ? C.white : C.black }}><span style={{ color: C.cobalt, fontWeight: 700 }}>CR-0004: approved</span><br /><span style={{ color: C.g500 }}>Approved 9 Dec</span></div>
              </Win>
            </Place>
          );
        })}
      </Space>
    </Ground>
  );
};

// 6 build: Claude Code reads the decisions, updates the card, and the checks catch drift ---------
const TERM: [string, string, number][] = [
  ["Read", "change-requests/CR-0004.md  (approved 9 Dec)", 0],
  ["Read", "components/promo-card.md", 28],
  ["Edit", "src/components/PromoCard.tsx  +42", 62],
  ["Edit", "docs/components/promo-card.md  +6", 96],
];
const Build: React.FC = () => {
  const b = useBeats(2);
  const frame = useCurrentFrame();
  const pr1 = b[1] + 132;
  const pr2 = b[1] + 222;
  return (
    <Ground>
      <Space cam={{ rx: 4, ry: kf(frame, [0, 14 * S], [6, -6]) }} cy="50%">
        <Place y={-230 - 1000 * kf(frame, [pr2 - 16, pr2 + 14], [0, 1])}>
          <Win kind="terminal" title="Claude Code: harbourline-website" w={940} h={560}>
            <div style={{ padding: "26px 30px", fontFamily: MONO, fontSize: 28, lineHeight: 1.55, color: C.g300 }}>
              <div style={{ color: C.white }}>{"> "}<Typed text="Add the countdown timer to campaign pages" at={b[0] + 6} cps={34} color={C.white} /></div>
              {TERM.map(([verb, what, d]) => (
                <Grow key={what} at={b[1] + d}>
                  <div style={{ marginTop: 6 }}><span style={{ color: C.petal }}>{"⏺ "}</span><span style={{ color: C.white, fontWeight: 700 }}>{verb}</span> {what}</div>
                </Grow>
              ))}
              <Grow at={b[1] + 118}><div style={{ marginTop: 12, color: C.white }}>Countdown added. Card updated in the same pull request.</div></Grow>
            </div>
          </Win>
        </Place>
        <Place x={-20} y={kf(frame, [pr1, pr1 + 22, pr2 - 16, pr2 + 14], [900, 220, 220, -150])} z={110}>
          <Win kind="web" title="pull/58" w={980} h={300}>
            <div style={{ padding: "22px 30px", fontSize: 26, display: "grid", gap: 10 }}>
              <div style={{ fontWeight: 700, fontSize: 30 }}>Countdown on campaign pages</div>
              <div style={{ fontFamily: MONO, fontSize: 21, color: C.g500 }}>PromoCard.tsx +42 · promo-card.md +6</div>
              <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: kf(frame, [pr1 + 30, pr1 + 42], [0, 1]) }}>
                <span style={{ width: 30, height: 30, borderRadius: 15, background: C.cobalt, color: C.white, display: "grid", placeItems: "center", fontSize: 18, fontWeight: 700 }}>✓</span>
                brain-check: cards in sync
              </div>
            </div>
          </Win>
        </Place>
        <Place x={20} y={kf(frame, [pr2, pr2 + 22], [1100, 210])} z={160}>
          <Win kind="web" title="pull/59" w={980} h={240}>
            <div style={{ padding: "22px 30px", fontSize: 26, display: "grid", gap: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 30 }}>Promo Card spacing</div>
              <div><span style={{ background: C.fire, color: C.black, fontWeight: 700, padding: "10px 18px", fontSize: 30 }}>brain-check: promo-card.md not updated</span></div>
            </div>
          </Win>
        </Place>
      </Space>
    </Ground>
  );
};

// 7 safe: approval, secrets stopped, clients kept apart: one large shot per beat -------------
const Shot: React.FC<{ at: number; out: number; children: React.ReactNode }> = ({ at, out, children }) => {
  const frame = useCurrentFrame();
  const o = kf(frame, [at, at + 12, out, out + 12], [0, 1, 1, 0]);
  const y = kf(frame, [at, at + 18, out, out + 18], [80, 0, 0, -120]);
  const ry = kf(frame, [at, at + 60], [-10, 4]);
  return (
    <Space cam={{ rx: 6, ry }} cy="45%">
      <Place y={y} o={o}>{children}</Place>
    </Space>
  );
};
const Safe: React.FC = () => {
  const b = useBeats(3);
  const frame = useCurrentFrame();
  const bounce = kf(frame, [b[2] + 16, b[2] + 36, b[2] + 54], [0, 1, 0.55]);
  const card: React.CSSProperties = { width: 960, background: C.white, borderRadius: 20, border: `1px solid ${C.g300}`, boxShadow: "0 12px 24px rgba(30,30,30,0.10), 0 40px 80px rgba(30,30,30,0.18)", fontFamily: FONT, fontSize: 38, overflow: "hidden", position: "relative" };
  const tree = (name: string, rows: string[]): React.ReactNode => (
    <div>
      <div style={{ fontWeight: 700, fontSize: 40 }}>{name}</div>
      <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 24, color: C.g500, lineHeight: 1.6 }}>{rows.map((r) => <div key={r}>{r}</div>)}</div>
    </div>
  );
  return (
    <Ground>
      <Shot at={b[0]} out={b[1] - 8}>
        <div style={{ ...card, padding: 52 }}>
          <div style={{ fontSize: 26, letterSpacing: "0.12em", textTransform: "uppercase", color: C.g500 }}>Claude</div>
          <div style={{ fontWeight: 700, fontSize: 52, marginTop: 10 }}>Update the project brain?</div>
          <div style={{ marginTop: 22, color: C.g600, fontSize: 32 }}>CR-0004 status: approved<br />approvals.md: new row, 9 Dec</div>
          <div style={{ display: "flex", gap: 18, marginTop: 36 }}>
            <span style={{ background: C.cobalt, color: C.white, borderRadius: 14, padding: "18px 40px", fontWeight: 700, transform: `scale(${kf(frame, [b[0] + 40, b[0] + 46, b[0] + 54], [1, 0.94, 1])})` }}>Yes</span>
            <span style={{ border: `1px solid ${C.g300}`, borderRadius: 14, padding: "18px 40px" }}>Change</span>
          </div>
        </div>
      </Shot>
      <Shot at={b[1]} out={b[2] - 8}>
        <div style={card}>
          <div style={{ padding: "52px 52px 40px" }}>Here's the API key:<br /><span style={{ fontFamily: MONO, fontSize: 40, filter: `blur(${kf(frame, [b[1] + 18, b[1] + 32], [0, 9])}px)` }}>sk-live-4f9a2c71e0b8</span></div>
          <div style={{ background: C.fire, color: C.black, fontWeight: 700, fontSize: 40, padding: "28px 52px", opacity: kf(frame, [b[1] + 24, b[1] + 34], [0, 1]) }}>Stopped. That looks like a secret.</div>
        </div>
      </Shot>
      <Shot at={b[2]} out={9999}>
        <div style={{ ...card, padding: 52, display: "grid", gridTemplateColumns: "1fr 14px 1fr", gap: 40, height: 420 }}>
          {tree("Harbourline", ["decisions/", "approvals.md", "components/"])}
          <div style={{ background: C.black }} />
          {tree("Another client", ["decisions/", "approvals.md", "components/"])}
          <div style={{ position: "absolute", left: 52 + bounce * 210, bottom: 52 }}><SourceChip size={30}>consent wording</SourceChip></div>
        </div>
      </Shot>
    </Ground>
  );
};

// 8 close: three habits, then the line --------------------------------------------------------
const Close: React.FC = () => {
  const b = useBeats(5);
  const frame = useCurrentFrame();
  const out = kf(frame, [b[4] - 8, b[4] + 4], [1, 0]);
  const ring = kf(frame, [b[4], b[4] + 40], [0, 1]);
  const R = 340;
  return (
    <Ground bg={C.black}>
      <div style={{ position: "absolute", left: M, right: M, top: 180, opacity: out }}>
        <div style={{ fontSize: T.label, letterSpacing: "0.14em", textTransform: "uppercase", color: C.g300, opacity: kf(frame, [b[0], b[0] + 10], [0, 1]) }}>Three habits</div>
        {["Name the project.", "Capture what's agreed.", "Check before you say yes."].map((t, i) => (
          <div key={t} style={{ display: "flex", gap: 32, alignItems: "baseline", marginTop: 40 }}>
            <div style={{ fontSize: 88, fontWeight: 900, color: C.petal, opacity: kf(frame, [b[i + 1], b[i + 1] + 8], [0, 1]) }}>{i + 1}</div>
            <Reveal text={t} at={b[i + 1]} size={84} color={C.white} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: M, right: M, top: 200 }}>
        <Reveal text="One project." at={b[4]} size={128} color={C.white} />
        <Reveal text="One memory." at={b[4] + 10} size={128} color={C.white} />
        <Reveal text="Every Claude." at={b[4] + 20} size={128} color={C.petal} />
      </div>
      <svg width={R} height={R} style={{ position: "absolute", right: 0, bottom: 300 }} viewBox={`0 0 ${R} ${R}`}>
        <path d={`M ${R} ${R - R * ring} A ${R * ring} ${R * ring} 0 0 0 ${R - R * ring} ${R} L ${R - (R * ring) / 2} ${R} A ${(R * ring) / 2} ${(R * ring) / 2} 0 0 1 ${R} ${R - (R * ring) / 2} Z`} fill={C.cobalt} />
      </svg>
    </Ground>
  );
};

export const SCENES: Record<string, SceneDef> = {
  hook: { Component: Hook },
  "one-memory": { Component: OneMemory },
  "how-it-works": { Component: HowItWorks },
  ask: { Component: Ask },
  capture: { Component: Capture },
  build: { Component: Build },
  safe: { Component: Safe },
  close: { Component: Close },
};
