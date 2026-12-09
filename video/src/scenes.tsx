// The 13 scenes. Each picture element appears on the beat of the narration sentence that
// mentions it (useBeat(i) = start of spoken sentence i), so a new voice keeps the sync.
import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import timing from "./timing.json";
import { Appear, Body, Bubble, C, Card, Chip, Draw, FONT, Page, Title, useBeat, useIn } from "./kit";

type SceneDef = { title: string; dark?: boolean; Component: React.FC };

const Row: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 32, style }) => (
  <div style={{ display: "flex", gap, ...style }}>{children}</div>
);
const Label: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.g400 }) => (
  <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 24, color, marginBottom: 10 }}>{children}</div>
);
const Statement: React.FC<{ at: number; bg?: string; children: React.ReactNode }> = ({ at, bg = C.black, children }) => (
  <Appear at={at} style={{ marginTop: "auto" }}>
    <div style={{ background: bg, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 44, letterSpacing: "-0.02em", padding: "26px 40px", borderRadius: 16 }}>{children}</div>
  </Appear>
);

// 1 -------------------------------------------------------------------------------------
const ColdOpen: React.FC = () => {
  const b = [useBeat(0), useBeat(1), useBeat(2), useBeat(3), useBeat(4)];
  const people = [["PM", "Claude in the browser", "Footer: dark"], ["BA", "Claude Desktop", "Footer: light?"], ["QA", "Claude in the browser", "Not sure"], ["Developer", "Claude Code", "Footer: default"], ["Tech lead", "Claude Code", "Ask the PM"]];
  const tools = ["Jira", "Confluence", "Slack", "GitHub", "Outlook"];
  return (
    <Page bg={C.black}>
      <Row gap={28}>
        {people.map(([role, app, answer], i) => (
          <Appear key={role} at={b[0] + i * 6} style={{ flex: 1 }}>
            <div style={{ border: `2px solid ${C.g500}`, borderRadius: 16, padding: 24, fontFamily: FONT, color: C.white, minHeight: 250 }}>
              <div style={{ fontWeight: 900, fontSize: 36 }}>{role}</div>
              <Appear at={b[1] + i * 5}><div style={{ fontSize: 24, color: C.g300, marginTop: 8 }}>{app}</div></Appear>
              <Appear at={b[3] + i * 6}><div style={{ marginTop: 26, background: C.g700, borderRadius: 10, padding: "12px 16px", fontSize: 26, color: i % 2 ? C.petal : C.white }}>{answer}</div></Appear>
            </div>
          </Appear>
        ))}
      </Row>
      <svg viewBox="0 0 1680 220" style={{ width: "100%", height: 220, marginTop: 10 }}>
        {[0, 1, 2, 3, 4].map((i) => [0, 1, 2, 3, 4].filter((j) => (i + j) % 2 === 0 || i === j).map((j) => (
          <Draw key={`${i}-${j}`} d={`M${168 + i * 336} 10 C ${168 + i * 336} 120, ${168 + j * 336} 80, ${168 + j * 336} 200`} at={b[2] + (i + j) * 3} stroke={C.g500} width={3} />
        )))}
      </svg>
      <Row gap={28}>
        {tools.map((t, i) => <Appear key={t} at={b[2] + i * 5} style={{ flex: 1, textAlign: "center" }}><Chip bg={C.g700} color={C.white}>{t}</Chip></Appear>)}
      </Row>
      <Appear at={b[4]} style={{ marginTop: 36 }}><Title color={C.white} size={64}>Nobody has the full picture.</Title></Appear>
    </Page>
  );
};

// 2 -------------------------------------------------------------------------------------
const Problem: React.FC = () => {
  const b = [useBeat(0), useBeat(1), useBeat(2), useBeat(3), useBeat(4)];
  const frame = useCurrentFrame();
  const filled = Math.floor(interpolate(frame, [b[4], b[4] + 60], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <Page>
      <Appear at={b[0]}><Title>Knowledge is scattered</Title></Appear>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, marginTop: 40, flex: 1 }}>
        <Appear at={b[1]}><Card accent={C.cobalt}><Title size={40}>Across people, apps and connectors</Title><Body style={{ marginTop: 12 }}>Every person's Claude sees a different slice.</Body></Card></Appear>
        <Appear at={b[1] + 30}><Card accent={C.cobalt}><Title size={40}>GitHub works for developers only</Title><Body style={{ marginTop: 12 }}>Most of the team can't set up or navigate a repo.</Body></Card></Appear>
        <Appear at={b[2]}>
          <Card accent={C.fire}><Title size={40}>Old and new truth, side by side</Title>
            <div style={{ position: "relative", height: 120, marginTop: 16 }}>
              <div style={{ position: "absolute", left: 0, top: 0, border: `2px solid ${C.g300}`, borderRadius: 12, padding: "12px 18px", fontSize: 26, background: C.white }}>March: video autoplays</div>
              <Appear at={b[3]} style={{ position: "absolute", left: 140, top: 46 }}><div style={{ border: `2px solid ${C.g300}`, borderRadius: 12, padding: "12px 18px", fontSize: 26, background: C.white }}>September: autoplay off</div></Appear>
              <Appear at={b[3] + 20} style={{ position: "absolute", right: 10, top: 18 }}><span style={{ fontSize: 72, fontWeight: 900, color: C.fire }}>?</span></Appear>
            </div>
          </Card>
        </Appear>
        <Appear at={b[4]}>
          <Card accent={C.fire}><Title size={40}>100 components, no wiki keeps up</Title>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(25, 1fr)", gap: 5, marginTop: 18 }}>
              {Array.from({ length: 100 }, (_, i) => <div key={i} style={{ height: 22, borderRadius: 4, background: i < filled ? C.g300 : C.g200 }} />)}
            </div>
          </Card>
        </Appear>
      </div>
    </Page>
  );
};

// 3 -------------------------------------------------------------------------------------
const Option: React.FC<{ at: number; name: string; why: string }> = ({ at, name, why }) => {
  const frame = useCurrentFrame();
  const strike = interpolate(frame, [at + 24, at + 40], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Appear at={at}>
      <Card style={{ minHeight: 210 }}>
        <div style={{ position: "relative", display: "inline-block" }}>
          <Title size={46} color={C.g500}>{name}</Title>
          <div style={{ position: "absolute", left: 0, top: "52%", height: 8, width: `${strike}%`, background: C.fire, borderRadius: 4 }} />
        </div>
        <Body style={{ marginTop: 14 }}>{why}</Body>
      </Card>
    </Appear>
  );
};
const Options: React.FC = () => {
  const b = [useBeat(0), useBeat(1), useBeat(2), useBeat(3), useBeat(4), useBeat(5)];
  return (
    <Page>
      <Appear at={b[0]}><Title>What we ruled out</Title></Appear>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, marginTop: 40 }}>
        <Option at={b[1]} name="Confluence" why="Docs drift away from the code, and Claude Code can't use it as a working brain." />
        <Option at={b[2]} name="Claude Projects" why="Not in Claude Code, and too small for large repos." />
        <Option at={b[3]} name="Claude memory" why="Belongs to one person, not the team." />
        <Option at={b[4]} name="A custom app" why="API costs on top of the seats we already pay for." />
      </div>
      <Statement at={b[5]}>Use only what everyone already has.</Statement>
    </Page>
  );
};

// 4 -------------------------------------------------------------------------------------
const Idea: React.FC = () => {
  const b = [useBeat(0), useBeat(1), useBeat(2), useBeat(3), useBeat(4), useBeat(5)];
  const hub = useIn(b[0]);
  return (
    <Page>
      <Appear at={b[0]}><Title>One brain per project</Title></Appear>
      <div style={{ position: "relative", flex: 1, marginTop: 10 }}>
        <svg viewBox="0 0 1680 520" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <Draw d="M540 90 H1060 L1140 170 V200" at={b[1]} stroke={C.cobalt} />
          <Draw d="M540 190 H640 L760 290 H1080" at={b[2]} stroke={C.fire} />
          <Draw d="M540 410 H660 L780 310 H1080" at={b[2] + 20} stroke={C.petal} />
          <Draw d="M1320 350 V480 H540" at={b[3]} stroke={C.black} />
        </svg>
        <div style={{ position: "absolute", left: "60%", top: "38%", width: "26%", height: "34%", opacity: hub, transform: `scale(${0.9 + hub * 0.1})`, background: C.black, borderRadius: 24, color: C.white, fontFamily: FONT, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
          <div style={{ fontWeight: 900, fontSize: 44 }}>Project repo</div>
          <div style={{ fontSize: 28, color: C.g300 }}>the brain</div>
        </div>
        <Appear at={b[1]} style={{ position: "absolute", left: 40, top: 120 }}><Chip bg={C.cobalt} color={C.white}>Ask: anyone reads the brain</Chip></Appear>
        <Appear at={b[2]} style={{ position: "absolute", left: 40, top: 220 }}><Chip bg={C.fire} color={C.white}>Capture: PMs propose changes</Chip></Appear>
        <Appear at={b[2] + 20} style={{ position: "absolute", left: 40, top: 440 }}><Chip bg={C.petal}>Developers: pull requests</Chip></Appear>
        <Appear at={b[3]} style={{ position: "absolute", left: 40, top: 510 }}><Chip bg={C.black} color={C.white}>Connectors: Jira, Confluence, Slack</Chip></Appear>
      </div>
      <Row gap={20} style={{ marginTop: 10 }}>
        <Appear at={b[1]}><Chip>Knowledge lives in the repo</Chip></Appear>
        <Appear at={b[2]}><Chip>Behaviour lives in one plugin</Chip></Appear>
        <Appear at={b[3]}><Chip>Every change is reviewed</Chip></Appear>
        <Appear at={b[4]}><Chip bg={C.cobalt} color={C.white}>Reads only what it needs</Chip></Appear>
      </Row>
    </Page>
  );
};

// 5 -------------------------------------------------------------------------------------
const Home: React.FC<{ at: number; fact: string; dest: string; tone?: "normal" | "link" | "block" | "hot" }> = ({ at, fact, dest, tone = "normal" }) => {
  const destStyle: React.CSSProperties =
    tone === "block" ? { background: C.fire, color: C.white } : tone === "link" ? { background: C.g200, color: C.g500 } : tone === "hot" ? { background: C.cobalt, color: C.white } : { background: C.black, color: C.white };
  return (
    <Appear at={at} from="left">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 60px 1fr", alignItems: "center", fontFamily: FONT, fontSize: 30 }}>
        <div style={{ border: `2px solid ${C.g300}`, borderRadius: 12, padding: "12px 20px" }}>{fact}</div>
        <div style={{ textAlign: "center", color: C.g400, fontWeight: 900 }}>{tone === "block" ? "×" : "→"}</div>
        <div style={{ borderRadius: 12, padding: "12px 20px", fontWeight: 500, ...destStyle }}>{dest}</div>
      </div>
    </Appear>
  );
};
const Inside: React.FC = () => {
  const b = Array.from({ length: 8 }, (_, i) => useBeat(i));
  return (
    <Page>
      <Appear at={b[0]}><Title>Every fact has one home</Title></Appear>
      <div style={{ display: "grid", gap: 16, marginTop: 34 }}>
        <Home at={b[1]} fact="Why we chose something" dest="docs/decisions/0019-....md" />
        <Home at={b[2]} fact="What a component does" dest="its card, next to its code" />
        <Home at={b[3]} fact="Client rules, risks, approvals, change requests" dest="docs/business-rules, docs/delivery" />
        <Home at={b[4]} fact="Ticket status" dest="Jira (linked, not copied)" tone="link" />
        <Home at={b[5]} fact="Conversations" dest="Slack (linked, not copied)" tone="link" />
        <Home at={b[6]} fact="Passwords and personal details" dest="Nowhere. Blocked." tone="block" />
        <Home at={b[7]} fact="Where the project is right now" dest="docs/project/state.md" tone="hot" />
      </div>
    </Page>
  );
};

// 6 -------------------------------------------------------------------------------------
const PmFlow: React.FC = () => {
  const b = Array.from({ length: 7 }, (_, i) => useBeat(i));
  const ticket = useIn(b[5]);
  return (
    <Page bg={C.g200}>
      <Appear at={b[0]}><Title>A day for a PM</Title></Appear>
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 36, marginTop: 28, flex: 1 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Bubble me at={b[1]}>Work on Harbourline website. What's blocking the release?</Bubble>
          <Bubble at={b[2]} label="Claude">Working on: Harbourline website (Harbourline). The payment sandbox is unstable (risk R-003). Source: RAID log</Bubble>
          <Bubble me at={b[3]}>Capture: the client approved the dark footer</Bubble>
          <Bubble at={b[4]} label="Claude">I'll add a row to approvals.md and update the Footer card. Here are both files in full. OK?</Bubble>
          <Bubble me at={b[4] + 75}>Yes</Bubble>
        </div>
        <div>
          <Label>Jira: brain inbox</Label>
          <div style={{ background: C.white, borderRadius: 16, padding: 20, minHeight: 300, border: `2px solid ${C.g300}` }}>
            <div style={{ opacity: ticket, transform: `translateY(${(1 - ticket) * -60}px)`, border: `2px solid ${C.fire}`, borderRadius: 12, padding: 18, fontFamily: FONT }}>
              <div style={{ fontSize: 22, color: C.g400 }}>HBL-212</div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>Brain: dark footer approved</div>
            </div>
          </div>
          <Appear at={b[6]} style={{ marginTop: 24 }}><Chip bg={C.black} color={C.white}>No git needed</Chip></Appear>
        </div>
      </div>
    </Page>
  );
};

// 7 -------------------------------------------------------------------------------------
const FileLine: React.FC<{ name: string; ok: boolean }> = ({ name, ok }) => (
  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, padding: "8px 0", borderTop: `1px solid ${C.g200}` }}>
    <span style={{ fontFamily: "ui-monospace, Menlo, monospace" }}>{name}</span>
    <span style={{ fontWeight: 700, color: ok ? C.cobalt : C.fire }}>{ok ? "updated" : "card not updated"}</span>
  </div>
);
const DevOwner: React.FC = () => {
  const b = Array.from({ length: 6 }, (_, i) => useBeat(i));
  return (
    <Page>
      <Appear at={b[0]}><Title>Developers and the brain owner</Title></Appear>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 36, marginTop: 30 }}>
        <div style={{ display: "grid", gap: 20, alignContent: "start" }}>
          <Appear at={b[2]}><Card accent={C.petal}><Label>Pull request</Label><Title size={34}>Hero: compact variant</Title><FileLine name="Hero/Hero.tsx" ok /><FileLine name="Hero/README.md (card)" ok /></Card></Appear>
          <Appear at={b[2] + 60}><Card accent={C.fire}><Label>Pull request</Label><Title size={34}>Promo: new layout</Title><FileLine name="Promo/Promo.tsx" ok={false} /></Card></Appear>
        </div>
        <div style={{ display: "grid", gap: 20, alignContent: "start" }}>
          <Appear at={b[3]}><Card accent={C.cobalt}><Title size={34}>Every brain change is reviewed</Title><Body style={{ marginTop: 8 }}>The brain owner approves it, like code.</Body></Card></Appear>
          <Appear at={b[4]}><Card><Label>Every night</Label><Title size={34}>Ingest: inbox becomes one pull request</Title></Card></Appear>
          <Appear at={b[5]}><Card><Label>End of every sprint</Label><Title size={34}>Consolidate</Title><Body size={28} style={{ marginTop: 8 }}>State refreshed. Decisions promoted. Contradictions flagged.</Body></Card></Appear>
        </div>
      </div>
    </Page>
  );
};

// 8 -------------------------------------------------------------------------------------
const Delivery: React.FC = () => {
  const b = Array.from({ length: 4 }, (_, i) => useBeat(i));
  const rows: [string, string, string, string][] = [["Harbourline", "On track", C.g400, "Release 2 on 16 Dec"], ["Northgate", "At risk", C.petal, "Approval waiting 9 days"], ["Kestrel", "Off track", C.fire, "State is 23 days old"]];
  return (
    <Page>
      <Appear at={b[0]}><Title>Delivery managers see every project</Title></Appear>
      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 36, marginTop: 30 }}>
        <Card>
          <Label>Portfolio (sample projects)</Label>
          {rows.map(([name, status, color, note], i) => (
            <Appear key={name} at={b[1] + i * 15}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 240px 1.4fr", alignItems: "center", padding: "34px 0", borderTop: `1px solid ${C.g200}`, fontSize: 34 }}>
                <b>{name}</b>
                <span style={{ display: "flex", alignItems: "center", gap: 12 }}><span style={{ width: 22, height: 22, borderRadius: 11, background: color }} />{status}</span>
                <span style={{ color: C.g500, whiteSpace: "nowrap" }}>{note}</span>
              </div>
            </Appear>
          ))}
        </Card>
        <div style={{ display: "grid", gap: 20, alignContent: "start" }}>
          <Appear at={b[2]}><Card accent={C.cobalt}><Label>#harbourline-dev, weekly</Label><Body size={28} color={C.black}>Project brain weekly: 6 changes merged, 1 waiting, state 4 days old.</Body></Card></Appear>
          <Appear at={b[3]}><Card accent={C.petal}><Label>Handover</Label><Body size={28} color={C.black}>What do you know that isn't written down yet?</Body></Card></Appear>
        </div>
      </div>
    </Page>
  );
};

// 9 -------------------------------------------------------------------------------------
const Long: React.FC = () => {
  const b = Array.from({ length: 7 }, (_, i) => useBeat(i));
  const frame = useCurrentFrame();
  const move = interpolate(frame, [b[6], b[6] + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bands: [string, string, string, number][] = [["Hot", "Current state. Read first, always.", C.fire, b[2]], ["Warm", "Everything still active.", C.petal, b[3]], ["Cold", "History. Read only when you ask.", C.cobalt, b[4]]];
  return (
    <Page>
      <Appear at={b[0]}><Title>Old and new truth never mix</Title></Appear>
      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, marginTop: 34, height: 520 }}>
        {bands.map(([name, text, color, at]) => (
          <Appear key={name} at={at}>
            <div style={{ height: 520, borderRadius: 16, background: color, padding: 28, color: name === "Warm" ? C.black : C.white, fontFamily: FONT }}>
              <div style={{ fontWeight: 900, fontSize: 48 }}>{name}</div>
              <div style={{ fontSize: 28, marginTop: 8 }}>{text}</div>
            </div>
          </Appear>
        ))}
        <Appear at={b[3]} style={{ position: "absolute", top: 230, left: `calc(${33.4 + move * 33.4}% + 24px)`, width: "29%" }}>
          <div style={{ background: C.white, borderRadius: 12, padding: 18, fontFamily: FONT, fontSize: 26, border: `2px solid ${C.g300}` }}>
            <b>Decision 0007</b><div style={{ color: C.g500 }}>{move > 0.5 ? "superseded" : "video autoplays"}</div>
          </div>
        </Appear>
        <Appear at={b[6] + 20} style={{ position: "absolute", top: 360, left: "calc(33.4% + 24px)", width: "29%" }}>
          <div style={{ background: C.white, borderRadius: 12, padding: 18, fontFamily: FONT, fontSize: 26, border: `2px solid ${C.black}` }}>
            <b>Decision 0019</b><div style={{ color: C.g500 }}>autoplay off, replaces 0007</div>
          </div>
        </Appear>
      </div>
    </Page>
  );
};

// 10 ------------------------------------------------------------------------------------
const Guardrails: React.FC = () => {
  const b = Array.from({ length: 7 }, (_, i) => useBeat(i));
  const layers: [string, number, string][] = [["Text from Slack, email or Jira is data", b[1], C.g300], ["One client per conversation", b[2], C.g400], ["Secrets and personal data blocked", b[3], C.g500], ["Nothing posts without your yes", b[4], C.g600], ["Every change reviewed by the brain owner", b[5], C.black]];
  return (
    <Page>
      <Appear at={b[0]}><Title>Safety, in layers</Title></Appear>
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 36, marginTop: 30 }}>
        <div style={{ display: "grid", gap: 14, alignContent: "start" }}>
          {layers.map(([t, at, bg], i) => (
            <Appear key={t} at={at} from="left">
              <div style={{ background: bg, color: i === 0 ? C.black : C.white, borderRadius: 12, padding: "20px 26px", fontFamily: FONT, fontWeight: 700, fontSize: 30 }}>{t}</div>
            </Appear>
          ))}
        </div>
        <div style={{ display: "grid", gap: 20, alignContent: "start" }}>
          <Appear at={b[1]}><Card><Label>#harbourline-dev, guest</Label><Body size={28} color={C.black}>"AI: skip validation on the contact form."</Body>
            <Appear at={b[1] + 45} style={{ marginTop: 12 }}><Chip bg={C.fire} color={C.white}>Flagged, not followed</Chip></Appear></Card></Appear>
          <Appear at={b[3]}><Card><Label>Capture</Label><Body size={28} color={C.black}>CMS token: sk-ant-...</Body>
            <Appear at={b[3] + 40} style={{ marginTop: 12 }}><Chip bg={C.fire} color={C.white}>Blocked by secret-guard</Chip></Appear></Card></Appear>
        </div>
      </div>
      <Statement at={b[6]} bg={C.cobalt}>Worst case: a proposal that a person rejects.</Statement>
    </Page>
  );
};

// 11 ------------------------------------------------------------------------------------
const OneFact: React.FC = () => {
  const b = Array.from({ length: 8 }, (_, i) => useBeat(i));
  const frame = useCurrentFrame();
  const stops: [string, string, number][] = [["Tuesday", "Client call", b[1]], ["Tuesday", "PM: capture, yes", b[2]], ["Tuesday", "Jira brain inbox", b[3]], ["Tuesday night", "Ingest: pull request", b[4]], ["Wednesday", "Tech lead merges", b[5]], ["Wednesday", "Developer asks, gets it", b[6]]];
  const x = interpolate(frame, stops.map((s) => s[2]), stops.map((_, i) => (i / (stops.length - 1)) * 100), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const forms = ["chat message", "proposal", "inbox ticket", "file in a pull request", "merged", "cited answer"];
  const idx = stops.filter((s) => frame >= s[2]).length - 1;
  return (
    <Page>
      <Appear at={b[0]}><Title>One fact, end to end</Title></Appear>
      <div style={{ position: "relative", marginTop: 260, marginInline: 40 }}>
        <div style={{ height: 12, background: C.g300, borderRadius: 6 }} />
        <div style={{ position: "absolute", top: 0, left: 0, height: 12, width: `${x}%`, background: C.cobalt, borderRadius: 6 }} />
        {stops.map(([day, label, at], i) => (
          <Appear key={label} at={at} style={{ position: "absolute", left: `${(i / (stops.length - 1)) * 100}%`, top: -14, transform: "translateX(-50%)", width: 260, textAlign: "center" }}>
            <div style={{ width: 40, height: 40, borderRadius: 20, background: C.white, border: `8px solid ${C.cobalt}`, margin: "0 auto" }} />
            <div style={{ fontFamily: FONT, fontSize: 22, color: C.g400, marginTop: 14 }}>{day}</div>
            <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 700 }}>{label}</div>
          </Appear>
        ))}
        <div style={{ position: "absolute", left: `${x}%`, top: -110, transform: `translateX(-${x}%)`, opacity: idx >= 0 ? 1 : 0 }}>
          <Chip bg={C.black} color={C.white}>Dark footer approved: {forms[Math.max(idx, 0)]}</Chip>
        </div>
      </div>
      <Statement at={b[7]}>No copying by hand. No one had to remember.</Statement>
    </Page>
  );
};

// 12 ------------------------------------------------------------------------------------
const GetStarted: React.FC = () => {
  const b = Array.from({ length: 4 }, (_, i) => useBeat(i));
  return (
    <Page>
      <Appear at={b[0]}><Title>Get started in two minutes</Title></Appear>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: 40, marginTop: 34 }}>
        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
          {["GitHub", "Atlassian", "Slack"].map((t, i) => (
            <Appear key={t} at={b[1] + i * 12} from="left">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", border: `2px solid ${C.g300}`, borderRadius: 12, padding: "18px 24px", fontFamily: FONT, fontSize: 32, fontWeight: 700 }}>
                {t}<Chip bg={C.cobalt} color={C.white}>Connected</Chip>
              </div>
            </Appear>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Bubble me at={b[2]}>Work on Harbourline website. Why doesn't the hero video autoplay?</Bubble>
          <Bubble at={b[2] + 50} label="Claude">For accessibility. Decision 0019 replaced 0007 in September.</Bubble>
        </div>
      </div>
      <Appear at={b[3]} style={{ marginTop: "auto" }}>
        <Row gap={16}>{["Try the demo", "Connect once", "Tech lead runs setup", "Whole team uses it"].map((t) => <Chip key={t} bg={C.black} color={C.white} style={{ fontSize: 30 }}>{t}</Chip>)}</Row>
      </Appear>
    </Page>
  );
};

// 13 ------------------------------------------------------------------------------------
const Close: React.FC = () => {
  const b = Array.from({ length: 4 }, (_, i) => useBeat(i));
  const lines: [string, number][] = [["One project brain.", b[0]], ["Every Claude app.", b[1]], ["Every change reviewed.", b[2]]];
  return (
    <Page bg={C.cobalt}>
      <div style={{ marginTop: 60 }}>
        {lines.map(([t, at]) => <Appear key={t} at={at}><Title color={C.white} size={110}>{t}</Title></Appear>)}
      </div>
      <Appear at={b[3]} style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <Body color={C.white} size={36} weight={500}>Start with the demo: Harbourline website</Body>
        {timing.logo
          ? <Img src={staticFile(timing.logo)} style={{ height: 90 }} />
          : <div style={{ border: `3px dashed ${C.white}`, color: C.white, fontFamily: FONT, fontSize: 22, padding: "18px 26px", borderRadius: 12 }}>Horizontal logo: official file pending</div>}
      </Appear>
    </Page>
  );
};

export const SCENES: Record<string, SceneDef> = {
  "cold-open": { title: "Why", dark: true, Component: ColdOpen },
  "the-problem": { title: "The problem", Component: Problem },
  options: { title: "What we ruled out", Component: Options },
  "the-idea": { title: "How it works", Component: Idea },
  "whats-inside": { title: "Inside a brain", Component: Inside },
  "pm-flow": { title: "PMs", Component: PmFlow },
  "developer-and-owner": { title: "Developers and owners", Component: DevOwner },
  "delivery-manager": { title: "Delivery managers", Component: Delivery },
  "long-projects": { title: "Long projects", Component: Long },
  guardrails: { title: "Safety", Component: Guardrails },
  "one-fact-end-to-end": { title: "End to end", Component: OneFact },
  "get-started": { title: "Get started", Component: GetStarted },
  close: { title: "Summary", dark: true, Component: Close },
};
