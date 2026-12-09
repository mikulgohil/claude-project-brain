// Builds every scene of the video and one paused GSAP timeline.
// Animation cues are tied to spoken words: T(scene, "phrase") returns when that phrase is said.
// render.mjs drives it frame by frame through window.__seek(t).
/* global gsap, MotionPathPlugin */
gsap.registerPlugin(MotionPathPlugin);
const TL = window.__TL;
const stage = document.getElementById("stage");
const tl = gsap.timeline({ paused: true });
const missing = [];

// ---------- timing helpers ----------
const sceneOf = (id) => TL.scenes.find((s) => s.id === id);
const norm = (w) => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, "");
function T(id, phrase, n = 0, edge = "s") {
  const s = sceneOf(id);
  const parts = phrase.split(" ").map(norm);
  let count = 0;
  for (let i = 0; i <= s.words.length - parts.length; i++) {
    if (parts.every((p, j) => norm(s.words[i + j].w) === p)) {
      if (count === n) return edge === "e" ? s.words[i + parts.length - 1].e : s.words[i].s;
      count++;
    }
  }
  missing.push(`${id}: "${phrase}"`);
  return s.audioStart;
}

// ---------- DOM helpers ----------
const px = (x, y, w, h) => `left:${x}px;top:${y}px;${w != null ? `width:${w}px;` : ""}${h != null ? `height:${h}px;` : ""}`;
function add(parent, html) {
  parent.insertAdjacentHTML("beforeend", html.trim());
  return parent.lastElementChild;
}
function svgLayer(parent) {
  return add(parent, `<svg class="ov" viewBox="0 0 1080 1350"></svg>`);
}
function path(svg, d, cls = "") {
  const ns = "http://www.w3.org/2000/svg";
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", d);
  if (cls) p.setAttribute("class", cls);
  svg.appendChild(p);
  return p;
}
function arrowHead(svg, x, y, angleDeg, cls = "head") {
  const ns = "http://www.w3.org/2000/svg";
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", "M0,0 L-16,-9 L-16,9 Z");
  p.setAttribute("class", cls);
  p.setAttribute("transform", `translate(${x},${y}) rotate(${angleDeg})`);
  svg.appendChild(p);
  return p;
}

// ---------- animation helpers ----------
function inn(target, t, from = { y: 28 }, dur = 0.6, extra = {}) {
  gsap.set(target, { autoAlpha: 0, ...from });
  tl.to(target, { autoAlpha: 1, x: 0, y: 0, scale: 1, rotation: 0, duration: dur, ease: "power3.out", ...extra }, t);
}
function pop(target, t, dur = 0.5) {
  inn(target, t, { scale: 0.6 }, dur, { ease: "back.out(1.8)" });
}
function out(target, t, dur = 0.4, to = {}) {
  tl.to(target, { autoAlpha: 0, duration: dur, ease: "power2.in", ...to }, t);
}
function draw(p, t, dur = 0.7) {
  const L = p.getTotalLength();
  // hidden until drawn: a round line cap otherwise shows as a stray dot at the path start
  gsap.set(p, { strokeDasharray: L, strokeDashoffset: L, visibility: "hidden" });
  tl.set(p, { visibility: "visible" }, t);
  tl.to(p, { strokeDashoffset: 0, duration: dur, ease: "power2.inOut" }, t);
}
function makeScene(id, bg = "#fff") {
  const s = sceneOf(id);
  const el = add(stage, `<section class="scene" id="s-${id}" style="background:${bg}"></section>`);
  tl.to(el, { autoAlpha: 1, duration: 0.45, ease: "power1.out" }, s.start);
  if (id !== TL.scenes.at(-1).id) tl.to(el, { autoAlpha: 0, duration: 0.45, ease: "power1.in" }, s.end - 0.2);
  return { el, s };
}
function header(el, id, eyebrow, title, sub) {
  const s = sceneOf(id);
  const t0 = s.start + 0.15;
  if (eyebrow) inn(add(el, `<div class="abs eyebrow" style="${px(64, 150)}">${eyebrow}</div>`), t0, { y: 16 });
  const h = add(el, `<div class="abs h1" style="${px(64, 186, 952)}">${title}</div>`);
  inn(h, t0 + 0.1, { y: 24 });
  if (sub) inn(add(el, `<div class="abs sub" style="${px(64, 268, 952)}">${sub}</div>`), t0 + 0.25, { y: 16 });
}
const tag = (kind, text) =>
  `<span class="tag ${kind}"><i></i>${text}</span>`;

// ---------- icons (24px grid) ----------
const ic = {
  browser: `<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M2.5 8.5h19"/><circle cx="5.5" cy="6.3" r=".4"/><circle cx="7.6" cy="6.3" r=".4"/>`,
  code: `<path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15"/>`,
  doc: `<path d="M6 2.8h8.2L19 7.6V21H6z"/><path d="M14 2.8V8h5M9 12h7M9 15h7M9 18h4.5"/>`,
  frame: `<path d="M7 3v18M17 3v18M3 7h18M3 17h18"/>`,
  phone: `<path d="M5 3.5h3.2l1.6 4.4-2.1 1.4a11 11 0 0 0 7 7l1.4-2.1 4.4 1.6v3.2a2 2 0 0 1-2.2 2A17 17 0 0 1 3 5.7a2 2 0 0 1 2-2.2z"/>`,
  cal: `<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>`,
  check: `<path d="m5 12.5 4.5 4.5L19 7.5"/>`,
  pen: `<path d="M4 20l4.2-1L19 8.2a2.1 2.1 0 0 0-3-3L5.2 16 4 20z"/><path d="M14.5 6.7l3 3"/>`,
  blocks: `<rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><rect x="8" y="3" width="8" height="8" rx="1.5"/>`,
  list: `<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.2 1.2L6.8 5M3.5 12l1.2 1.2L6.8 11M3.5 18l1.2 1.2L6.8 17"/>`,
  eye: `<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>`,
  arrowR: `<path d="M4 12h15M13 6l6 6-6 6"/>`,
};
const icon = (name, size = 48, color = "currentColor") =>
  `<svg class="icon" viewBox="0 0 24 24" width="${size}" height="${size}" style="color:${color}">${ic[name]}</svg>`;
const site = (w, h, accent = "var(--cobalt)") =>
  `<div class="site" style="width:${w}px;height:${h}px"><div class="bar"><i></i><i></i><i></i></div><div class="sb"><div class="nav"><b></b><span></span><span></span><span></span></div><div class="hero" style="background:${accent}"><em></em><em class="s"></em></div><div class="row"><div></div><div></div><div></div></div></div></div>`;
const person = (size, color = "var(--ink)") =>
  `<div class="person" style="--s:${size}px;--c:${color}"><div class="hd"></div><div class="bd"></div></div>`;
const claude = (x, y, w, h, fs = 44, small = "") =>
  `<div class="abs claude" style="${px(x, y, w, h)}font-size:${fs}px">Claude${small ? `<small>${small}</small>` : ""}</div>`;

// colour tokens come from :root in index.html (GSAP needs resolved values to tween colours)
const tok = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// ---------- extra icons for this video (24px grid, 2.2 stroke) ----------
Object.assign(ic, {
  folder: `<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2.2h8.8A1.5 1.5 0 0 1 21 8.7V18a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18z"/>`,
  mail: `<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>`,
  lock: `<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>`,
  shield: `<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/>`,
  split: `<path d="M12 3v18"/><rect x="3" y="6" width="6" height="12" rx="1.5"/><rect x="15" y="6" width="6" height="12" rx="1.5"/>`,
  head: `<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>`,
  desktop: `<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8.5 21h7M12 17v4"/>`,
  git: `<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 7v10M18 10c0 4-6 3-11.5 7"/>`,
  inbox: `<path d="M3 13.5 5.5 5h13l2.5 8.5V19a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19z"/><path d="M3 13.5h5l1.5 2.5h5l1.5-2.5h5"/>`,
  merge: `<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="15" r="2"/><path d="M6 7v10M6 9c0 4 4 6 10 6"/>`,
});
const T2 = (s) => `<span style="color:var(--cobalt)">${s}</span>`;

// ---------- persistent chrome: white logo on cobalt (open, close), ink logo on white ----------
const logo = document.getElementById("logo");
logo.insertAdjacentHTML("beforeend", `<div class="lw abs" style="inset:0">${window.__LOGO}</div><div class="li abs" style="inset:0">${window.__LOGO}</div>`);
const lw = logo.querySelector(".lw"), li = logo.querySelector(".li"), dx = document.getElementById("dx");
gsap.set(li, { autoAlpha: 0 });
gsap.set(dx, { color: tok("--white") });
{
  const second = sceneOf("problem").start, close = sceneOf("close").start;
  tl.to(lw, { autoAlpha: 0, duration: 0.45 }, second);
  tl.to(li, { autoAlpha: 1, duration: 0.45 }, second);
  tl.to(dx, { color: tok("--cobalt"), duration: 0.45 }, second);
  tl.to(li, { autoAlpha: 0, duration: 0.45 }, close);
  tl.to(lw, { autoAlpha: 1, duration: 0.45 }, close);
  tl.to(dx, { color: tok("--white"), duration: 0.45 }, close);
}

// =====================================================================
// 1. OPEN: knowledge piles up, then scatters; Claude starts from zero
{
  const id = "open";
  const { el, s } = makeScene(id, "var(--cobalt)");
  el.style.color = "var(--white)";
  const title = add(el, `<div class="abs" style="${px(64, 250, 952)}font-size:90px;font-weight:800;letter-spacing:-.035em;line-height:1">Every project<br>builds up knowledge.</div>`);
  inn(title, s.start + 0.3, { y: 36 }, 0.8);
  const know = [["Decisions", "check", "decisions"], ["Client rules", "list", "client rules"], ["Approvals", "pen", "approvals"], ["Design reasons", "frame", "reasons"]];
  const cards = know.map(([t, i, cue], k) => {
    const c = add(el, `<div class="abs" style="${px(64 + k * 242, 510, 226, 210)}background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.4);border-radius:24px;padding:26px;display:flex;flex-direction:column;justify-content:space-between">${icon(i, 56, "#fff")}<div style="font-size:28px;font-weight:700;line-height:1.1;letter-spacing:-.015em">${t}</div></div>`);
    pop(c, T(id, cue));
    return c;
  });
  // scattered into heads, inboxes and meeting notes
  const places = [["People's heads", "head", "heads"], ["Inboxes", "mail", "inboxes"], ["Meeting notes", "doc", "meeting notes"]];
  places.forEach(([t, i, cue], k) => {
    const c = add(el, `<div class="abs" style="${px(64 + k * 328, 780, 296, 130)}border:3px dashed var(--petal);border-radius:24px;display:flex;align-items:center;gap:18px;padding:0 26px">${icon(i, 46, "#fff")}<div style="font-size:28px;font-weight:700;letter-spacing:-.015em">${t}</div></div>`);
    pop(c, T(id, cue));
  });
  const tScatter = T(id, "heads") - 0.3;
  cards.forEach((c, k) => tl.to(c, { y: 270, x: [40, -60, 70, -40][k], rotation: [-6, 4, -3, 7][k], scale: 0.7, autoAlpha: 0, duration: 1.4, ease: "power2.in" }, tScatter + k * 0.12));
  // Claude, starting from zero
  const cl = add(el, `<div class="abs" style="${px(64, 960, 952, 140)}display:flex;align-items:center;gap:26px">
    <div class="claude" style="width:260px;height:120px;font-size:44px;background:#fff;color:var(--cobalt);box-shadow:none">Claude</div>
    <div style="font-size:40px;font-weight:800;letter-spacing:-.02em">starts every chat from <span style="color:var(--petal)">zero</span>.</div></div>`);
  inn(cl, T(id, "every chat"), { y: 24 });
}

// =====================================================================
// 2. PROBLEM: same question, different answers
{
  const id = "problem";
  const { el, s } = makeScene(id);
  header(el, id, "The problem", `Same question.<br>${T2("Different answers.")}`);
  const q = add(el, `<div class="abs card" style="${px(64, 350, 952, 84)}display:flex;align-items:center;gap:16px;padding:0 28px;font-size:28px;font-weight:600">${icon("list", 32, "var(--cobalt)")}"Is the newsletter box on the contact form ticked by default?"</div>`);
  inn(q, T(id, "same question") - 0.2, { y: 16 });
  const rows = [
    ["PM", "Yes, it's ticked by default.", true],
    ["Developer", "No. It has to start unticked.", false],
    ["QA", "Ticked, but only for EU visitors.", true],
    ["Designer", "Check with the legal team.", false],
    ["BA", "Not sure, I'd have to ask.", false],
  ];
  const t0 = T(id, "different answers");
  rows.forEach(([who, a, bad], k) => {
    const y = 460 + k * 104;
    const r = add(el, `<div class="abs" style="${px(64, y, 952, 88)}display:flex;align-items:center;gap:18px">
      ${person(46, "var(--cobalt)")}<div style="width:170px;font-size:24px;font-weight:700">${who}</div>
      <div class="cardw" style="flex:1;height:76px;display:flex;align-items:center;padding:0 24px;font-size:27px;font-weight:600;border-radius:18px">${a}</div></div>`);
    inn(r, t0 + k * 0.22, { x: 30 });
    if (bad) pop(add(el, `<div class="abs x" style="${px(980, y + 21)}">✕</div>`), T(id, "pasted") + k * 0.15);
  });
  const note = add(el, `<div class="abs small" style="${px(64, 990, 952)}font-weight:700;color:var(--ink)">Each chat only knows what someone pasted in.</div>`);
  inn(note, T(id, "pasted") - 0.3, { y: 10 });
  out(note, T(id, "rework") - 0.4, 0.3);
  [["Rework", "rework", 210], ["Missed client rule", "missed", 340], ["Slipped release", "slipped release", 300]].reduce((x, [t, cue, w]) => {
    const c = add(el, `<div class="abs chip pet" style="${px(x, 1000, w, 64)}justify-content:center;font-size:24px">${t}</div>`);
    pop(c, T(id, cue));
    return x + w + 16;
  }, 64);
}

// =====================================================================
// 3. TURN: one big sentence
{
  const id = "turn";
  const { el, s } = makeScene(id);
  const a = add(el, `<div class="abs" style="${px(64, 420, 952)}font-size:84px;font-weight:800;letter-spacing:-.035em;line-height:1.02">Not which AI.</div>`);
  const b = add(el, `<div class="abs" style="${px(64, 540, 952)}font-size:98px;font-weight:800;letter-spacing:-.04em;line-height:1;color:var(--cobalt)">Where the knowledge lives.</div>`);
  inn(a, s.start + 0.2, { y: 24 });
  inn(b, T(id, "where"), { y: 30 }, 0.8);
  tl.to(a, { opacity: 0.35, duration: 0.5 }, T(id, "where"));
}

// =====================================================================
// 4. BRAIN: plain files in the repo
{
  const id = "brain";
  const { el, s } = makeScene(id);
  header(el, id, "Project Brain", `Plain files,<br>${T2("next to the code.")}`);
  const repo = add(el, `<div class="abs cardw" style="${px(64, 360, 952, 740)}"></div>`);
  inn(repo, s.start + 0.4, { y: 24 });
  const bar = add(el, `<div class="abs" style="${px(92, 384, 896)}display:flex;align-items:center;gap:14px;font-size:24px;font-weight:700">${icon("git", 34, "var(--cobalt)")}harbourline-website <span class="small" style="font-size:20px">GitHub repo</span></div>`);
  inn(bar, T(id, "github repo") - 0.2, { y: 10 });
  const src = add(el, `<div class="abs" style="${px(92, 450, 420, 76)}border-radius:16px;background:var(--surface);display:flex;align-items:center;gap:14px;padding:0 22px;font-size:26px;font-weight:700;color:var(--muted)">${icon("folder", 34)}src <span style="font-weight:500;font-size:22px">the code</span></div>`);
  const docs = add(el, `<div class="abs" style="${px(540, 450, 448, 76)}border-radius:16px;background:var(--cobalt);color:#fff;display:flex;align-items:center;gap:14px;padding:0 22px;font-size:26px;font-weight:700">${icon("folder", 34, "#fff")}docs <span style="font-weight:500;font-size:22px;opacity:.85">the project brain</span></div>`);
  pop(docs, T(id, "folder"));
  inn(src, T(id, "next to the code"), { x: -24 });
  const files = [
    ["state.md", "Where the project is today", "one file"],
    ["decisions/", "Every decision", "every decision"],
    ["business-rules/", "Client rules", "client rule"],
    ["raid-log.md", "Risks", "risk"],
    ["approvals.md", "Client sign-offs", "approval"],
    ["change-requests/", "Change requests", "change request"],
  ];
  files.forEach(([f, d, cue], k) => {
    const x = 92 + (k % 2) * 456, y = 556 + Math.floor(k / 2) * 106;
    const c = add(el, `<div class="abs" style="${px(x, y, 440, 90)}border:2px solid ${k === 0 ? "var(--cobalt)" : "var(--line)"};border-radius:16px;display:flex;flex-direction:column;justify-content:center;padding:0 22px;gap:4px">
      <div style="font-size:24px;font-weight:800;letter-spacing:-.01em;${k === 0 ? "color:var(--cobalt)" : ""}">${f}</div><div class="small" style="font-size:19px">${d}</div></div>`);
    pop(c, T(id, cue), 0.45);
  });
  const home = add(el, `<div class="abs chip ink" style="${px(92, 884, 330, 52)}font-size:20px;height:52px;justify-content:center">${icon("check", 22, "#fff")}Exactly one home</div>`);
  pop(home, T(id, "one home"));
  const compsLbl = add(el, `<div class="abs small" style="${px(92, 960)}font-weight:700;color:var(--ink)">components/ — a card for every component</div>`.replace(" — ", ": "));
  inn(compsLbl, T(id, "every component") - 0.2, { y: 8 });
  ["Hero", "Promo Card", "Form", "Footer", "Search"].forEach((n, k) => {
    const t = add(el, `<div class="tile" style="${px(92 + k * 180, 996, 166, 84)}"><div class="th" style="opacity:1"><div class="wf2" style="inset:10px 10px 34px 10px"></div><div class="dot"></div></div><div class="nm" style="font-size:16px;bottom:7px">${n}</div></div>`);
    pop(t, T(id, "card") + k * 0.08, 0.4);
  });
}

// =====================================================================
// 5. APPS: one plugin, every Claude app, plus Jira, Confluence, Slack
{
  const id = "apps";
  const { el, s } = makeScene(id);
  header(el, id, "One company plugin", `Every Claude app,<br>${T2("the same way.")}`);
  const svg = svgLayer(el);
  const hub = add(el, claude(340, 640, 400, 170, 46, "reads the Project Brain"));
  pop(hub, T(id, "company plugin"));
  const apps = [["Claude in the browser", "browser", "browser"], ["Desktop app", "desktop", "desktop app"], ["Claude Code", "code", "claude code"]];
  apps.forEach(([t, i, cue], k) => {
    const x = 64 + k * 328;
    const c = add(el, `<div class="abs cardw col" style="${px(x, 380, 296, 170)}padding:0 26px;gap:14px">${icon(i, 50, "var(--cobalt)")}<div class="lbl" style="font-size:27px">${t}</div></div>`);
    inn(c, T(id, cue) - 0.15);
    const p = path(svg, `M${x + 148} 554 C${x + 148} 600 540 590 540 636`, "cob");
    draw(p, T(id, cue), 0.5);
  });
  const tools = [["Jira", "jira"], ["Confluence", "confluence"], ["Slack", "slack"]];
  tools.forEach(([t, cue], k) => {
    const x = 64 + k * 328;
    const c = add(el, `<div class="abs chip ink" style="${px(x, 900, 296, 64)}justify-content:center;font-size:25px">${t}</div>`);
    const p = path(svg, `M540 814 C540 860 ${x + 148} 850 ${x + 148} 896`, "faint");
    draw(p, T(id, cue) - 0.3, 0.4);
    pop(c, T(id, cue));
  });
  [["Nothing to install", "installs", 64, 440], ["No git needed", "nobody needs", 520, 496]].forEach(([t, cue, x, w]) => {
    const c = add(el, `<div class="abs chip out" style="${px(x, 1010, w, 70)}justify-content:center;font-size:26px">${icon("check", 28)}${t}</div>`);
    pop(c, T(id, cue));
  });
}

// =====================================================================
// 6. ASK: name the project; sourced answers; honest gaps
{
  const id = "ask";
  const { el, s } = makeScene(id);
  header(el, id, "Habit 1", `Name the project.`, "Claude answers from the brain, and shows where");
  const chat = add(el, `<div class="abs cardw" style="${px(64, 340, 952, 770)}"></div>`);
  inn(chat, s.start + 0.4, { y: 24 });
  const me = (y, t, at) => {
    const b = add(el, `<div class="abs" style="right:92px;top:${y}px;max-width:720px;background:var(--surface);border-radius:20px;padding:16px 24px;font-size:28px;font-weight:600">${t}</div>`);
    inn(b, at, { x: 24 });
  };
  const ai = (y, html, at) => {
    const b = add(el, `<div class="abs" style="${px(92, y, 880)}display:flex;gap:16px;font-size:28px;font-weight:500;line-height:1.3"><div style="flex:none;width:22px;height:22px;border-radius:6px;background:var(--cobalt);margin-top:7px"></div><div>${html}</div></div>`);
    inn(b, at, { y: 14 });
    return b;
  };
  me(372, "Work on Harbourline website", T(id, "name the project"));
  ai(456, `<span style="background:var(--cobalt);color:#fff;font-weight:700;padding:3px 12px;border-radius:8px">Working on: Harbourline website (Harbourline)</span>`, T(id, "confirms the client"));
  me(546, "Is the newsletter box ticked by default?", T(id, "answers from the brain") - 0.9);
  ai(630, `No. It starts unticked, with the legal team's approved wording.`, T(id, "answers from the brain"));
  const src = add(el, `<div class="abs" style="${px(130, 730)}display:inline-flex;align-items:center;gap:12px;border:2px solid var(--cobalt);color:var(--cobalt);border-radius:99px;padding:8px 20px;font-size:23px;font-weight:700">${icon("doc", 26)}Source: decisions/0021</div>`);
  pop(src, T(id, "shows the file"));
  me(820, "Who signs off analytics for the client?", T(id, "isn't recorded") - 0.4);
  const gap = ai(904, `<span style="background:var(--petal);color:var(--ink);font-weight:800;padding:4px 14px;border-radius:8px">Not in the project brain yet.</span>`, T(id, "says so"));
  const ng = add(el, `<div class="abs small" style="${px(130, 970)}font-size:24px">No guessing. Ask a person.</div>`);
  inn(ng, T(id, "instead of guessing"), { y: 8 });
  void gap;
}

// =====================================================================
// 7. CAPTURE: agreed on a call, in the brain the same day
{
  const id = "capture";
  const { el, s } = makeScene(id);
  header(el, id, "Habit 2", `Agreed? ${T2("Capture it.")}`);
  const svg = svgLayer(el);
  const steps = [
    ["head", "PM, straight after the call", "\"The client approved the countdown estimate.\"", "pm tells"],
    ["pen", "Claude drafts the change", "Shows the exact words first", "drafts"],
    ["inbox", "Jira brain inbox", "HBL-214", "jira inbox"],
    ["eye", "Tech lead reviews it like code", "Approved", "tech lead"],
    ["merge", "Merged", "Every Claude now knows", "merged"],
  ];
  steps.forEach(([i, t, d, cue], k) => {
    const y = 330 + k * 156;
    const last = k === 4;
    const c = add(el, `<div class="abs" style="${px(64, y, 600, 128)}border-radius:22px;${last ? "background:var(--cobalt);color:#fff" : "background:var(--surface)"};display:flex;align-items:center;gap:22px;padding:0 26px">
      ${icon(i, 46, last ? "#fff" : "var(--cobalt)")}<div><div style="font-size:27px;font-weight:800;letter-spacing:-.015em">${t}</div><div style="font-size:21px;font-weight:600;${last ? "opacity:.85" : "color:var(--muted)"};margin-top:4px">${d}</div></div></div>`);
    inn(c, T(id, cue) - 0.15, { x: -30 });
    if (k > 0) draw(path(svg, `M120 ${y - 26} V${y - 2}`, "cob"), T(id, cue) - 0.4, 0.3);
  });
  // the draft, with the exact words and a yes
  const draft = add(el, `<div class="abs cardw" style="${px(696, 330, 320, 440)}padding:26px;display:flex;flex-direction:column;gap:14px">
    <div class="small" style="font-weight:700;letter-spacing:.1em;color:var(--cobalt)">EXACT WORDS</div>
    <div style="font-size:23px;font-weight:700;line-height:1.25">CR-0004 Countdown timer</div>
    <div style="font-size:21px;line-height:1.35"><span style="text-decoration:line-through;color:var(--muted)">proposed</span> → <b style="color:var(--cobalt)">approved</b></div>
    <div style="font-size:21px;line-height:1.35">approvals.md: new row, client marketing lead</div>
    <div style="display:flex;gap:10px;margin-top:auto"><div class="yes chip cob" style="height:52px;font-size:21px;padding:0 22px">Yes</div><div class="chip" style="height:52px;font-size:21px;padding:0 18px;background:#fff;border:2px solid var(--line)">Change</div></div></div>`);
  inn(draft, T(id, "exact words") - 0.3, { x: 30 });
  tl.to(draft.querySelector(".yes"), { scale: 0.9, duration: 0.12, yoyo: true, repeat: 1 }, T(id, "after a yes"));
  // every Claude on the project now knows
  const tk = T(id, "every claude");
  for (let k = 0; k < 4; k++) {
    const x = 696 + (k % 2) * 168, y = 800 + Math.floor(k / 2) * 150;
    const c = add(el, `<div class="abs claude" style="${px(x, y, 152, 132)}font-size:25px;border-radius:22px">Claude<div class="ok" style="background:#fff;color:var(--cobalt);width:34px;height:34px">${icon("check", 20)}</div></div>`);
    pop(c, tk + k * 0.12, 0.45);
  }
}

// =====================================================================
// 8. BUILD: developers, same decisions in the code
{
  const id = "build";
  const { el, s } = makeScene(id);
  header(el, id, "Developers", `Same decisions,<br>${T2("in the code.")}`);
  const term = add(el, `<div class="abs" style="${px(64, 360, 952, 380)}background:var(--ink);border-radius:22px;padding:30px 34px;font-family:Menlo,'SF Mono',monospace;font-size:24px;line-height:1.7;color:#cfcdc8"></div>`);
  inn(term, s.start + 0.3, { y: 24 });
  const line = (y, html, at) => inn(add(el, `<div class="abs" style="${px(98, y, 890)}font-family:Menlo,'SF Mono',monospace;font-size:24px;color:#cfcdc8;white-space:nowrap">${html}</div>`), at, { x: -12 }, 0.35);
  line(394, `<span style="color:#fff">Claude Code &gt; add the countdown to campaign pages</span>`, T(id, "keep working"));
  line(450, `<span style="color:var(--petal)">●</span> Read  decisions/ and CR-0004 (approved)`, T(id, "reads the same decisions"));
  line(500, `<span style="color:var(--petal)">●</span> Edit  src/components/PromoCard.tsx`, T(id, "writes a line"));
  line(550, `<span style="color:var(--petal)">●</span> Edit  components/promo-card.md (the card)`, T(id, "updates the component's card"));
  line(616, `<span style="color:#fff">Done. Code and card in one pull request.</span>`, T(id, "same pull request"));
  const pr = (x, title, rows, at) => {
    const c = add(el, `<div class="abs cardw" style="${px(x, 780, 464, 300)}padding:26px;display:flex;flex-direction:column;gap:14px"><div style="font-size:26px;font-weight:800;letter-spacing:-.015em">${title}</div>${rows}</div>`);
    inn(c, at, { y: 24 });
    return c;
  };
  const row = (okCls, mark, t) => `<div style="display:flex;align-items:center;gap:14px;font-size:22px;font-weight:600"><div class="${okCls}" style="width:34px;height:34px;font-size:18px;flex:none">${mark}</div>${t}</div>`;
  pr(64, "Pull request: countdown", row("ok", icon("check", 20, "#fff"), "PromoCard.tsx") + row("ok", icon("check", 20, "#fff"), "promo-card.md") + row("ok", icon("check", 20, "#fff"), "Checks passed"), T(id, "same pull request") + 0.2);
  const bad = pr(552, "Pull request: spacing", row("ok", icon("check", 20, "#fff"), "PromoCard.tsx") + `<div class="xr" style="display:flex;align-items:center;gap:14px;font-size:22px;font-weight:700"><div class="x" style="width:34px;height:34px;font-size:18px;flex:none">✕</div>Card not updated</div>`, T(id, "if the code changes"));
  const flag = add(el, `<div class="abs chip pet" style="${px(580, 1000, 408, 56)}justify-content:center;font-size:22px">Check flags it before merge</div>`);
  pop(flag, T(id, "flag"));
  void bad;
}

// =====================================================================
// 9. GUARD: guardrails built in
{
  const id = "guard";
  const { el, s } = makeScene(id);
  header(el, id, "Guardrails", `Built in,<br>${T2("not bolted on.")}`);
  [
    ["check", "A person says yes", "Nothing is written without approval", "nothing is written"],
    ["lock", "Secrets are stopped", "Passwords and keys never reach the brain", "passwords"],
    ["shield", "Information, not instructions", "Text from Slack or email can't steer Claude", "text from slack"],
    ["split", "One client at a time", "Knowledge never mixes between clients", "one client's knowledge"],
  ].forEach(([i, t, d, cue], k) => {
    const dark = k === 3;
    const c = add(el, `<div class="abs" style="${px(64, 370 + k * 176, 952, 152)}border-radius:24px;${dark ? "background:var(--cobalt);color:#fff" : "background:var(--surface)"};display:flex;align-items:center;gap:30px;padding:0 36px">
      <div style="flex:none;width:84px;height:84px;border-radius:22px;background:${dark ? "#fff" : "var(--cobalt)"};display:flex;align-items:center;justify-content:center">${icon(i, 46, dark ? "var(--cobalt)" : "#fff")}</div>
      <div><div style="font-size:36px;font-weight:800;letter-spacing:-.025em">${t}</div><div style="font-size:24px;font-weight:500;${dark ? "opacity:.85" : "color:var(--muted)"};margin-top:6px">${d}</div></div></div>`);
    inn(c, T(id, cue) - 0.2, { x: -30 });
  });
}

// =====================================================================
// 10. ROLES: what each role does
{
  const id = "roles";
  const { el, s } = makeScene(id);
  header(el, id, "Your part", `What each ${T2("role does.")}`);
  [
    ["PMs, BAs, QA", "Ask, and capture what was agreed", "pms"],
    ["Developers", "Keep the component cards current", "developers"],
    ["Tech leads", "Review the brain like code", "tech leads"],
    ["Delivery managers", "See every project at a glance", "delivery managers"],
    ["Anyone leaving", "Hand over what only they know", "anyone leaving"],
  ].forEach(([r, a, cue], k) => {
    const y = 350 + k * 148;
    const c = add(el, `<div class="abs" style="${px(64, y, 952, 128)}display:flex;align-items:center;gap:26px;border-bottom:2px solid var(--line)">
      <div class="chip cob" style="width:330px;height:72px;justify-content:center;font-size:26px;flex:none">${r}</div>
      <div style="font-size:32px;font-weight:700;letter-spacing:-.02em">${a}</div></div>`);
    inn(c, T(id, cue) - 0.15, { x: -30 });
  });
}

// =====================================================================
// 11. STATUS: today and next
{
  const id = "status";
  const { el, s } = makeScene(id);
  header(el, id, "Where we are", "Today, and what comes next");
  const h1 = add(el, `<div class="abs" style="${px(64, 340)}">${tag("work", "Ready today")}</div>`);
  const h2 = add(el, `<div class="abs" style="${px(560, 340)}">${tag("build", "Next")}</div>`);
  inn(h1, s.start + 0.5, { y: 10 });
  inn(h2, T(id, "next") - 0.2, { y: 10 });
  [["Project Brain plugin", "plugin"], ["Checks in every pull request", "checks"], ["Demo project to try", "demo project"]].forEach(([t, cue], k) => {
    const c = add(el, `<div class="abs" style="${px(64, 410 + k * 150, 456, 130)}border-radius:20px;background:var(--cobalt);color:#fff;display:flex;align-items:center;gap:18px;padding:0 26px">
      <div class="ok" style="background:#fff;color:var(--cobalt);flex:none">${icon("check", 24)}</div><div style="font-size:29px;font-weight:800;letter-spacing:-.02em;line-height:1.1">${t}</div></div>`);
    inn(c, T(id, cue) - 0.2, { x: -24 });
  });
  [["Pilot on one live project", "pilot"], ["Every team", "every team"]].forEach(([t, cue], k) => {
    const c = add(el, `<div class="abs" style="${px(560, 410 + k * 150, 456, 130)}border-radius:20px;border:2.5px dashed var(--cobalt);display:flex;align-items:center;gap:16px;padding:0 24px">
      <div style="width:16px;height:16px;border-radius:50%;border:3px solid var(--cobalt);flex:none"></div><div style="font-size:29px;font-weight:800;letter-spacing:-.02em;line-height:1.1">${t}</div></div>`);
    inn(c, T(id, cue) - 0.2, { x: 24 });
  });
}

// =====================================================================
// 12. CLOSE
{
  const id = "close";
  const { el, s } = makeScene(id, "var(--cobalt)");
  el.style.color = "var(--white)";
  const cx = 540, cy = 470, R = 210;
  const svg = svgLayer(el);
  const ring = path(svg, `M${cx} ${cy - R} A${R} ${R} 0 1 1 ${cx - 0.1} ${cy - R}`);
  ring.style.stroke = "rgba(255,255,255,.45)";
  draw(ring, s.start + 0.2, 1.2);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
    const p = add(el, `<div class="abs center" style="${px(cx + R * Math.cos(a) - 32, cy + R * Math.sin(a) - 32, 64, 64)}border-radius:50%;background:${k % 3 === 0 ? "var(--petal)" : "#fff"}">${person(36, "var(--cobalt)")}</div>`);
    pop(p, s.start + 0.4 + k * 0.08, 0.4);
  }
  const hub = add(el, `<div class="abs center" style="${px(cx - 140, cy - 70, 280, 140)}flex-direction:column;background:#fff;color:var(--cobalt);border-radius:30px;font-size:40px;font-weight:800;letter-spacing:-.03em;line-height:1">Project<br>Brain</div>`);
  pop(hub, T(id, "project brain"));
  const a = add(el, `<div class="abs" style="${px(64, 760, 952)}text-align:center;font-size:66px;font-weight:800;letter-spacing:-.035em;line-height:1.05">One project. One memory.</div>`);
  const b = add(el, `<div class="abs" style="${px(64, 850, 952)}text-align:center;font-size:56px;font-weight:800;letter-spacing:-.03em;color:var(--petal)">Every Claude on the same page.</div>`);
  inn(a, T(id, "one project"), { y: 24 });
  inn(b, T(id, "every claude"), { y: 24 });
  const lg = add(el, `<div class="abs" style="${px(430, 980, 220, 87)}"><div class="lw" style="width:100%;height:100%">${window.__LOGO}</div></div>`);
  lg.querySelector("svg").style.cssText = "width:100%;height:100%";
  lg.querySelectorAll("path").forEach((p) => (p.style.fill = "var(--white)"));
  inn(lg, T(id, "same page") + 0.3, { y: 16 });
  tl.to([lw, dx], { autoAlpha: 0, duration: 0.4 }, T(id, "same page"));
}

// ---------- API for the renderer ----------
window.__duration = TL.total;
window.__missing = missing;
// returns nothing: handing the timeline object back to Playwright makes it serialise all of GSAP
window.__seek = (t) => {
  tl.time(t, false);
};
window.__ready = true;
if (missing.length) console.warn("missing cues", missing);
