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
  const second = sceneOf("what").start, close = sceneOf("close").start;
  tl.to(lw, { autoAlpha: 0, duration: 0.45 }, second);
  tl.to(li, { autoAlpha: 1, duration: 0.45 }, second);
  tl.to(dx, { color: tok("--cobalt"), duration: 0.45 }, second);
  tl.to(li, { autoAlpha: 0, duration: 0.45 }, close);
  tl.to(lw, { autoAlpha: 1, duration: 0.45 }, close);
  tl.to(dx, { color: tok("--white"), duration: 0.45 }, close);
}

// =====================================================================
// Setup-video helpers: real screenshots (img/), a cursor, highlight rings, typed text, chat UI
const IMG = {
  header: ["img/plugins-header.png", 1976, 233],
  headerConn: ["img/plugins-header-connectors.png", 1976, 233],
  addMenu: ["img/add-menu.png", 440, 435],
  picker: ["img/project-or-folder.png", 1344, 604],
  sidebar: ["img/sidebar-nav.png", 533, 544],
  modeClaude: ["img/mode-claude.png", 167, 72],
  modeCode: ["img/mode-code.png", 167, 72],
  pageFull: ["img/page-full.png", 1136, 824],
  pageDl: ["img/page-download.png", 696, 408],
  pageFlap: ["img/page-flap.png", 1464, 444],
  pageAsk: ["img/page-ask.png", 1464, 468],
};
// places a screenshot at (x, y) with width w; returns { el, h, at(rx, ry) } where at() maps 0..1 to stage px
function shot(parent, key, x, y, w, framed = true) {
  const [src, iw, ih] = IMG[key];
  const h = Math.round((w * ih) / iw);
  const el = add(parent, `<div class="abs ${framed ? "shot" : ""}" style="${px(x, y, w, h)}"><img src="${src}" style="width:100%;height:100%;display:block"></div>`);
  return { el, h, at: (rx, ry) => [x + rx * w, y + ry * h] };
}
function ring(parent, x, y, w, h, t, r = 14) {
  const el = add(parent, `<div class="abs ring" style="${px(x - 7, y - 7, w + 14, h + 14)}border-radius:${r}px"></div>`);
  pop(el, t, 0.45);
  return el;
}
const CUR = `<svg viewBox="0 0 24 24" width="40" height="40"><path d="M4 2.5 19 13.6l-6.6 1.1 3.9 7.2-2.9 1.4-3.8-7.3L4.5 20z" fill="#1e1e1e" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
function cursor(parent, x, y, t) {
  const el = add(parent, `<div class="abs cur" style="${px(x, y)}">${CUR}</div>`);
  gsap.set(el, { autoAlpha: 0 });
  tl.to(el, { autoAlpha: 1, duration: 0.3 }, t);
  return el;
}
function moveTo(c, x, y, t, dur = 0.7) {
  tl.to(c, { left: x, top: y, duration: dur, ease: "power2.inOut" }, t);
}
function click(c, t) {
  tl.to(c, { scale: 0.82, duration: 0.11, yoyo: true, repeat: 1, transformOrigin: "0 0" }, t);
}
// text that types itself in over dur seconds
function typed(parent, x, y, w, text, t, dur = 1.2, style = "") {
  const el = add(parent, `<div class="abs typed" style="${px(x, y, w)}${style}"></div>`);
  el.textContent = text;
  gsap.set(el, { clipPath: "inset(0 100% 0 0)", autoAlpha: 1 });
  tl.to(el, { clipPath: "inset(0 0% 0 0)", duration: dur, ease: `steps(${Math.max(8, Math.min(40, text.length))})` }, t);
  return el;
}
// rectangle of an element in stage coordinates (measure before inn()/pop() add their offsets)
function rectOf(node) {
  const r = node.getBoundingClientRect(), sr = stage.getBoundingClientRect();
  return { x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height };
}
const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
function skipCard(parent, y, label, targetId, t) {
  const el = add(parent, `<div class="abs skip" style="${px(64, y, 952, 96)}">${icon("arrowR", 40, "#fff")}<span>Skip to <b>${label}</b></span><em>${fmt(sceneOf(targetId).start)}</em></div>`);
  inn(el, t, { y: 20 });
  return el;
}
// simplified Claude-style UI pieces
const row = (iconName, name, meta, right = "") =>
  `<div class="prow"><div class="pic">${icon(iconName, 30)}</div><div class="pt"><b>${name}</b><span>${meta}</span></div>${right}</div>`;
const btn = (label, kind = "") => `<span class="pbtn ${kind}">${label}</span>`;
const bubble = (text) => `<div class="bub">${text}</div>`;
function simpl(parent, x, y, t) {
  const el = add(parent, `<div class="abs simpl" style="${px(x, y)}">Simplified</div>`);
  inn(el, t, { y: 8 });
  return el;
}
Object.assign(ic, {
  plug: `<path d="M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0zM12 16.5V21"/>`,
  github: `<path d="M9 19c-4 1.3-4-2-5.6-2.5M14.6 21v-3.4a3 3 0 0 0-.8-2.3c2.8-.3 5.7-1.4 5.7-6.2a4.8 4.8 0 0 0-1.3-3.3 4.5 4.5 0 0 0-.1-3.3s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6.2 0C6.1 2.2 5.1 2.5 5.1 2.5a4.5 4.5 0 0 0-.1 3.3 4.8 4.8 0 0 0-1.3 3.3c0 4.8 2.9 5.9 5.7 6.2a3 3 0 0 0-.8 2.3V21"/>`,
  slack: `<rect x="3" y="9.5" width="8" height="3.5" rx="1.75"/><rect x="13" y="11" width="8" height="3.5" rx="1.75"/><rect x="9.5" y="3" width="3.5" height="8" rx="1.75"/><rect x="11" y="13" width="3.5" height="8" rx="1.75"/>`,
  jira: `<path d="M12 3 21 12l-9 9-9-9z"/><path d="m12 8 4 4-4 4-4-4z"/>`,
  zip: `<path d="M6 2.8h8.2L19 7.6V21H6z"/><path d="M11 3v2h1.5v2H11v2h1.5v2H11v2"/>`,
  upload: `<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>`,
  key: `<circle cx="8" cy="15" r="4"/><path d="m11 12 8.5-8.5M16 6l2.5 2.5M14 8l2 2"/>`,
  msg: `<path d="M4 5h16v11H9l-4.5 3.5V16H4z"/>`,
  shot: `<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 15-5-5-8 9"/>`,
  laptop: `<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 18.5h18"/>`,
});

// =====================================================================
// 1. OPEN
{
  const id = "open";
  const { el, s } = makeScene(id, "var(--cobalt)");
  el.style.color = "var(--white)";
  const title = add(el, `<div class="abs" style="${px(64, 270, 952)}font-size:104px;font-weight:800;letter-spacing:-.04em;line-height:.98">Set up<br>Project Brain</div>`);
  inn(title, s.start + 0.25, { y: 36 }, 0.8);
  const sub = add(el, `<div class="abs" style="${px(64, 510, 952)}font-size:40px;font-weight:600;color:var(--petal)">in about five minutes</div>`);
  inn(sub, T(id, "about five minutes"), { y: 20 });
  [["Mac", "mac"], ["Windows", "windows"]].forEach(([n, cue], k) => {
    const c = add(el, `<div class="abs" style="${px(64 + k * 476, 650, 452, 250)}border:2px solid rgba(255,255,255,.45);border-radius:26px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px">${icon("laptop", 96, "#fff")}<div style="font-size:38px;font-weight:800">${n}</div></div>`);
    pop(c, T(id, cue));
  });
  const same = add(el, `<div class="abs center" style="${px(64, 940, 952, 70)}font-size:30px;font-weight:700">Same steps on both. Only clicks.</div>`);
  inn(same, T(id, "only need to click"), { y: 16 });
}

// =====================================================================
// 2. WHAT IT IS
{
  const id = "what";
  const { el, s } = makeScene(id);
  header(el, id, "What it is", `Ask Claude about<br>${T2("your project.")}`);
  const q1 = add(el, `<div class="abs" style="${px(360, 400, 656)}">${bubble("What did the client approve this month?")}</div>`);
  inn(q1, T(id, "what did the client approve"), { x: 30, y: 0 });
  const q2 = add(el, `<div class="abs" style="${px(460, 500, 556)}">${bubble("What's blocking the release?")}</div>`);
  inn(q2, T(id, "blocking the release"), { x: 30, y: 0 });
  const ans = add(el, `<div class="abs ans" style="${px(64, 620, 880, 330)}">
    <div class="wo">Working on: Acme website (Acme)</div>
    <div class="al">The client approved the new footer on 2 December and the checkout wording on 4 December.</div>
    <div class="src"></div></div>`);
  inn(ans, T(id, "claude answers"), { y: 24 });
  const src = ans.querySelector(".src");
  ["decisions", "approvals", "risk log"].forEach((t, k) => {
    const c = add(src, `<span class="srcchip">${icon("doc", 22)}${t}</span>`);
    pop(c, T(id, "where each answer") + k * 0.18);
  });
  const note = add(el, `<div class="abs small" style="${px(64, 980, 952)}">Example project and answer, made up for this video.</div>`);
  inn(note, T(id, "shared project notes"), { y: 10 });
}

// =====================================================================
// 3. WHERE ARE YOU: Plugins in the sidebar, hztl-project-brain under From your organization
{
  const id = "where";
  const { el, s } = makeScene(id);
  header(el, id, "Start here", `Is Project Brain<br>${T2("already there?")}`);
  const sb = shot(el, "sidebar", 64, 390, 330);
  inn(sb.el, T(id, "open claude"), { y: 20 });
  const [px1, py1] = sb.at(0, 0.895);
  ring(el, px1, py1, 330, sb.h * 0.081, T(id, "click plugins"));
  const list = add(el, `<div class="abs cardw" style="${px(430, 390, 586, 330)}padding:22px 24px">
    <div class="lbl" style="font-family:Georgia,serif;font-weight:600;font-size:30px;margin-bottom:6px">Plugins</div>
    <div class="small" style="margin-bottom:8px">From your organization</div>
    ${row("plug", "hztl-project-brain", "Plugin · From your organization")}
    ${row("doc", "brand-guidelines", "Skill · From your organization")}</div>`);
  inn(list, T(id, "click plugins") + 0.4, { y: 20 });
  simpl(el, 430, 728, T(id, "click plugins") + 0.6);
  ring(el, 448, 488, 550, 74, T(id, "look for the project brain plugin"));
  const yes = add(el, `<div class="abs route cob" style="${px(64, 800, 466, 300)}"><div class="rk">It's there</div><div class="rt">Part 1<br>Quick setup</div><div class="rm">3 steps · starts ${fmt(sceneOf("p1connect").start)}</div></div>`);
  pop(yes, T(id, "if it's there"));
  const no = add(el, `<div class="abs route out" style="${px(550, 800, 466, 300)}"><div class="rk">It isn't</div><div class="rt">Part 2<br>Full setup</div><div class="rm">starts ${fmt(sceneOf("p2ways").start)}</div></div>`);
  pop(no, T(id, "if it isn't"));
}

// =====================================================================
// 4. PART 1 / 1: connect your accounts
{
  const id = "p1connect";
  const { el, s } = makeScene(id);
  header(el, id, "Part 1 · Quick setup", `1. Connect<br>${T2("your accounts.")}`);
  const h = shot(el, "headerConn", 64, 390, 952);
  inn(h.el, T(id, "on the plugins page"), { y: 20 });
  const [cx, cy] = h.at(0.719, 0.59);
  ring(el, cx, cy, 952 * 0.102, h.h * 0.24, T(id, "connectors tab"), 12);
  const [sx, sy] = h.at(0.05, 0.6);
  typed(el, sx, sy + 2, 300, "GitHub", T(id, "search for github"), 0.6, "font-size:22px;font-weight:500;background:#f2f2f2;padding:1px 6px");
  const rows = add(el, `<div class="abs cardw" style="${px(64, 540, 952, 360)}padding:14px 26px">
    ${row("github", "GitHub", "Connector", btn("Connect", "dark"))}
    ${row("jira", "Atlassian", "Jira and Confluence · Connector", btn("Connect", "dark"))}
    ${row("slack", "Slack", "Connector", btn("Connect", "dark"))}</div>`);
  const rects = [...rows.querySelectorAll(".pbtn")].map((node) => rectOf(node));
  const okAt = (k, t) => {
    const r = rects[k];
    pop(add(el, `<div class="abs connected" style="${px(r.x + r.w - 170, r.y, 170, r.h)}">${icon("check", 22, "#fff")}Connected</div>`), t);
  };
  inn(rows, T(id, "search for github") + 0.3, { y: 20 });
  simpl(el, 64, 908, T(id, "search for github") + 0.5);
  const cur = cursor(el, 700, 980, T(id, "search for github") + 0.6);
  moveTo(cur, 900, 590, T(id, "click connect") - 0.6);
  click(cur, T(id, "click connect"));
  const auth = add(el, `<div class="abs dialog" style="${px(330, 700, 420, 220)}">${icon("github", 40)}<div style="font-weight:800;font-size:24px">Authorize Claude</div><div class="small">Sign in with your own GitHub account</div>${btn("Authorize", "green")}</div>`);
  pop(auth, T(id, "sign in"));
  out(auth, T(id, "do the same") - 0.2);
  okAt(0, T(id, "authorize"));
  okAt(1, T(id, "jira"));
  okAt(2, T(id, "slack"));
  moveTo(cur, 960, 1010, T(id, "authorize") + 0.2);
}

// =====================================================================
// 5. PART 1 / 2: access to the project
{
  const id = "p1access";
  const { el, s } = makeScene(id);
  header(el, id, "Part 1 · Quick setup", `2. Make sure you can<br>${T2("see your project.")}`);
  const who = add(el, `<div class="abs" style="${px(64, 400, 952, 60)}display:flex;align-items:center;gap:14px"><div class="center" style="width:56px;height:56px;border-radius:50%;background:var(--soft)">${person(30, "var(--cobalt)")}</div><div class="lbl">Message to your tech lead</div></div>`);
  inn(who, T(id, "ask your tech lead"), { y: 16 });
  const m1 = add(el, `<div class="abs" style="${px(200, 480, 816)}">${bubble("Hi! Can I have read access to the Acme website project on GitHub, and what's its exact name in Project Brain?")}</div>`);
  inn(m1, T(id, "ask your tech lead") + 0.3, { x: 30, y: 0 });
  const m2 = add(el, `<div class="abs" style="${px(64, 640, 640)}"><div class="bub left">Done! It's called <b>Acme website</b>.</div></div>`);
  inn(m2, T(id, "exact name"), { x: -30, y: 0 });
  const gh = add(el, `<div class="abs cardw" style="${px(64, 800, 952, 250)}padding:22px 28px">
    <div class="small" style="margin-bottom:12px">github.com › Settings › Applications › Claude</div>
    <div class="lbl" style="margin-bottom:16px">Organization access</div>
    <div class="prow" style="border:0"><div class="pic">${icon("blocks", 30)}</div><div class="pt"><b>Your company</b><span>Single sign-on</span></div>${btn("Grant", "dark")}</div></div>`);
  inn(gh, T(id, "single sign on"), { y: 20 });
  simpl(el, 64, 1058, T(id, "single sign on") + 0.2);
  ring(el, 870, 922, 120, 50, T(id, "grant"), 12);
}

// =====================================================================
// 6. PART 1 / 3: try it
{
  const id = "p1try";
  const { el, s } = makeScene(id);
  header(el, id, "Part 1 · Quick setup", `3. ${T2("Try it.")}`);
  const box = add(el, `<div class="abs composer" style="${px(64, 340, 952, 120)}"><span class="ph">How can I help you today?</span></div>`);
  inn(box, T(id, "start a new conversation"), { y: 20 });
  typed(el, 92, 368, 800, "Work on Acme website", T(id, "type"), 1.3, "font-size:30px;font-weight:600;background:#fff");
  const ans = add(el, `<div class="abs ans" style="${px(64, 500, 952, 330)}">
    <div class="wo">Working on: Acme website (Acme)</div>
    <div class="al">Phase: build, sprint 6. Next release on 19 December. Top open risk: the payment sandbox. What would you like to know?</div></div>`);
  inn(ans, T(id, "the answer should start"), { y: 24 });
  ring(el, 86, 524, 520, 52, T(id, "working on"), 12);
  const done = add(el, `<div class="abs" style="${px(64, 860, 952, 80)}display:flex;align-items:center;gap:16px"><div class="ok">${icon("check", 24, "#fff")}</div><div style="font-size:40px;font-weight:800;letter-spacing:-.02em">That's it. You're set up.</div></div>`);
  inn(done, T(id, "that's it"), { y: 16 });
  skipCard(el, 990, "Check it works", "check", T(id, "skip ahead"));
}

// =====================================================================
// 7. PART 2: two ways
{
  const id = "p2ways";
  const { el, s } = makeScene(id);
  header(el, id, "Part 2 · Full setup", `Not installed yet?<br>${T2("Two ways.")}`);
  const pg = shot(el, "pageFull", 64, 390, 560);
  inn(pg.el, T(id, "setup page"), { y: 20 });
  const tagp = add(el, `<div class="abs small" style="${px(64, 390 + pg.h + 10, 560)}">The setup page</div>`);
  inn(tagp, T(id, "setup page") + 0.2, { y: 10 });
  const a = add(el, `<div class="abs opt cob" style="${px(650, 390, 366, 300)}"><div class="rk">Recommended</div><div class="rt">Let Claude<br>do it</div><div class="rm">about 5 minutes</div></div>`);
  pop(a, T(id, "let claude do it"));
  const b = add(el, `<div class="abs opt out" style="${px(650, 720, 366, 300)}"><div class="rk">Or</div><div class="rt">Do it<br>yourself</div><div class="rm">5 steps · about 10 minutes</div></div>`);
  pop(b, T(id, "do it yourself"));
}

// =====================================================================
// 8. CLAUDE DOES IT: switch to Code, paste one line
{
  const id = "ccstart";
  const { el, s } = makeScene(id);
  header(el, id, "Option A · Let Claude do it", `Switch to Code,<br>${T2("paste one line.")}`);
  const mc = shot(el, "modeClaude", 64, 400, 334);
  const md = shot(el, "modeCode", 64, 400, 334);
  inn(mc.el, T(id, "open the claude app"), { y: 16 });
  gsap.set(md.el, { autoAlpha: 0 });
  tl.to(md.el, { autoAlpha: 1, duration: 0.3 }, T(id, "switch to code"));
  ring(el, 64 + 334 * 0.5, 400 + 6, 334 * 0.45, mc.h - 12, T(id, "switch to code"), 14);
  const lab = add(el, `<div class="abs" style="${px(430, 418, 586)}"><div class="lbl">Top left of the Claude app</div><div class="small">Speech bubble = Claude. &lt;/&gt; = Code.</div></div>`);
  inn(lab, T(id, "top left"), { y: 12 });
  const no = add(el, `<div class="abs chip dash" style="${px(64, 590, 952)}">No Code? Use "Do it yourself" instead.</div>`);
  inn(no, T(id, "if you don't have code"), { y: 12 });
  const box = add(el, `<div class="abs composer" style="${px(64, 700, 952, 250)}"><span class="ph" style="top:26px">Describe a task or ask a question</span><div class="folder">${icon("folder", 24)}Documents</div></div>`);
  inn(box, T(id, "pick your documents folder") - 0.3, { y: 20 });
  ring(el, 86, 888, 200, 46, T(id, "documents folder"), 12);
  typed(el, 92, 730, 880, "Set up Project Brain on this computer. Read and follow the instructions at …/setup/CLAUDE-CODE-SETUP.md", T(id, "paste it in"), 1.4, "font-size:24px;font-weight:600;line-height:1.35;white-space:normal;background:#fff");
  const ent = add(el, `<div class="abs" style="${px(840, 970, 176)}"><span class="kb">Enter ↵</span></div>`);
  pop(ent, T(id, "press enter"));
}

// =====================================================================
// 9. CLAUDE DOES IT: plan, Allow, work
{
  const id = "ccallow";
  const { el, s } = makeScene(id);
  header(el, id, "Option A · Let Claude do it", `Read it, then<br>${T2("click Allow.")}`);
  const plan = add(el, `<div class="abs ans" style="${px(64, 390, 952, 230)}"><div class="lbl" style="margin-bottom:10px">Here's my plan</div>
    <div class="al" style="font-size:24px">1. Download the Project Brain plugin (165 KB).<br>2. Set up your project folder in Documents.<br>3. Check everything. Nothing gets installed.</div></div>`);
  inn(plan, T(id, "explains its plan"), { y: 20 });
  const ask = add(el, `<div class="abs dialog wide" style="${px(64, 650, 952, 200)}"><div style="font-weight:800;font-size:24px">Allow Claude to run this?</div><div class="small" style="font-size:22px">Download hztl-project-brain-plugin.zip into Documents › Project Brain</div><div style="display:flex;gap:14px;justify-content:flex-end;width:100%">${btn("Deny", "light")}${btn("Allow", "dark")}</div></div>`);
  inn(ask, T(id, "asks before each action"), { y: 20 });
  const sl9 = simpl(el, 64, 858, T(id, "asks before each action") + 0.2);
  const cur = cursor(el, 600, 980, T(id, "read each request"));
  moveTo(cur, 935, 800, T(id, "click allow") - 0.6);
  click(cur, T(id, "click allow"));
  const r9 = ring(el, 870, 786, 128, 50, T(id, "click allow"), 12);
  const dn = add(el, `<div class="abs" style="${px(720, 868, 296)}"><span class="kb">Deny = stop and ask</span></div>`);
  pop(dn, T(id, "deny"));
  out(ask, T(id, "claude downloads") - 0.3);
  out(dn, T(id, "claude downloads") - 0.3);
  out([cur, r9, sl9], T(id, "claude downloads") - 0.3);
  [["Plugin downloaded", "downloads the plugin"], ["Project folder ready", "project folder"], ["Everything checked", "checks everything"], ["Problems fixed by Claude", "fixes problems"]].forEach(([t, cue], k) => {
    const r = add(el, `<div class="abs card" style="${px(64 + (k % 2) * 476, 660 + Math.floor(k / 2) * 110, 452, 90)}display:flex;align-items:center;gap:16px;padding:0 20px"><div class="ok">${icon("check", 24, "#fff")}</div><div class="lbl">${t}</div></div>`);
    pop(r, T(id, cue));
  });
}

// =====================================================================
// 10. CLAUDE DOES IT: the clicks that stay yours
{
  const id = "cclast";
  const { el, s } = makeScene(id);
  header(el, id, "Option A · Let Claude do it", `The last few clicks<br>${T2("are yours.")}`);
  const why = add(el, `<div class="abs chip" style="${px(64, 390, 952)}">${icon("eye", 30)}Claude can't click inside the app for you.</div>`);
  inn(why, T(id, "can't click inside"), { y: 14 });
  [["Add the plugin", "add the plugin"], ["Open your project", "open your project"], ["Connect your accounts", "connect your accounts"]].forEach(([t, cue], k) => {
    const c = add(el, `<div class="abs step" style="${px(64, 490 + k * 130, 952, 110)}"><b>${k + 1}</b><span>${t}</span></div>`);
    pop(c, T(id, cue));
  });
  const same = add(el, `<div class="abs small" style="${px(64, 890, 952)}">Exactly as in the "do it yourself" steps that follow.</div>`);
  inn(same, T(id, "same as in the next"), { y: 10 });
  skipCard(el, 990, "Check it works", "check", T(id, "skip ahead"));
}

// =====================================================================
// 11. DO IT YOURSELF: download, then upload the plugin
{
  const id = "diyplugin";
  const { el, s } = makeScene(id);
  header(el, id, "Option B · Do it yourself", `Download, then<br>${T2("upload the plugin.")}`);
  const dl = shot(el, "pageDl", 64, 380, 430, false);
  inn(dl.el, T(id, "go to step two"), { y: 20 });
  const cur = cursor(el, 420, 640, T(id, "go to step two") + 0.3);
  const [bx, by] = dl.at(0.35, 0.6);
  moveTo(cur, bx, by, T(id, "click download") - 0.6);
  click(cur, T(id, "click download"));
  const zip = add(el, `<div class="abs chip" style="${px(530, 400, 486)}">${icon("zip", 30)}hztl-project-brain-plugin.zip</div>`);
  pop(zip, T(id, "leave the file"));
  const zipn = add(el, `<div class="abs small" style="${px(530, 470, 486)}">In Downloads. Keep it as a zip.</div>`);
  inn(zipn, T(id, "as a zip"), { y: 10 });
  const h = shot(el, "header", 64, 660, 952);
  inn(h.el, T(id, "then in claude"), { y: 20 });
  const [ax, ay] = h.at(0.925, 0.55);
  moveTo(cur, ax + 30, ay + 20, T(id, "then add") - 0.5);
  click(cur, T(id, "then add"));
  // same scale as the header screenshot (952/1976), aligned so the menu's Add button sits on the header's
  const mw = Math.round(440 * (952 / 1976));
  const [hAx, hAy] = h.at(0.925, 0.59);
  const m = shot(el, "addMenu", Math.round(hAx - mw * 0.68), Math.round(hAy - mw * (435 / 440) * 0.03), mw, false);
  inn(m.el, T(id, "then add") + 0.15, { y: -10 });
  const [ux, uy] = m.at(0.04, 0.22);
  moveTo(cur, ux + 90, uy + 20, T(id, "upload plugin") - 0.5);
  click(cur, T(id, "upload plugin"));
  ring(el, ux, uy, mw * 0.9, m.h * 0.125, T(id, "upload plugin"), 10);
  const added = add(el, `<div class="abs cardw" style="${px(64, 1010, 650, 100)}padding:6px 22px">${row("plug", "hztl-project-brain", "Your plugins", `<div class="ok" style="width:36px;height:36px">${icon("check", 20, "#fff")}</div>`)}</div>`);
  pop(added, T(id, "appears in your list"));
  out(cur, T(id, "appears in your list"));
}

// =====================================================================
// 12. DO IT YOURSELF: connect your project
{
  const id = "diyproject";
  const { el, s } = makeScene(id);
  header(el, id, "Option B · Do it yourself", `Connect<br>${T2("your project.")}`);
  const a = add(el, `<div class="abs card" style="${px(64, 380, 466, 320)}padding:26px">
    <div class="lbl" style="margin-bottom:16px">With the GitHub connector</div>${row("github", "GitHub", "Connector", `<span class="connected" style="position:static">${icon("check", 20, "#fff")}Connected</span>`)}
    <div class="small" style="margin-top:14px">Same as part 1, step 1.</div></div>`);
  inn(a, T(id, "github connector"), { y: 20 });
  const b = add(el, `<div class="abs card" style="${px(550, 380, 466, 320)}padding:26px"><div class="lbl" style="margin-bottom:22px">With a zip file</div>
    <div style="display:flex;align-items:center;gap:14px" class="flow"><span class="fz">${icon("zip", 52)}</span><span class="fa">${icon("arrowR", 34)}</span><span class="ff">${icon("folder", 52)}</span><span class="fa2">${icon("arrowR", 34)}</span><span class="fd" style="font-size:22px;font-weight:700">Documents</span></div></div>`);
  inn(b, T(id, "with a zip file"), { y: 20 });
  const f = b.querySelector(".flow");
  [".fa", ".ff"].forEach((q) => pop(f.querySelector(q), T(id, "unzip it")));
  [".fa2", ".fd"].forEach((q) => pop(f.querySelector(q), T(id, "move the folder")));
  const pk = shot(el, "picker", 140, 730, 800);
  inn(pk.el, T(id, "under the message box"), { y: 20 });
  const [p1x, p1y] = pk.at(0.02, 0.4);
  ring(el, p1x, p1y, 800 * 0.21, pk.h * 0.09, T(id, "project or folder"), 10);
  const [p2x, p2y] = pk.at(0.04, 0.885);
  ring(el, p2x, p2y, 800 * 0.36, pk.h * 0.08, T(id, "add folder"), 10);
}

// =====================================================================
// 13. DO IT YOURSELF: connect work accounts
{
  const id = "diyaccounts";
  const { el, s } = makeScene(id);
  header(el, id, "Option B · Do it yourself", `Connect your<br>${T2("work accounts.")}`);
  const h = shot(el, "headerConn", 64, 390, 952);
  inn(h.el, T(id, "on the plugins page"), { y: 20 });
  const [cx, cy] = h.at(0.719, 0.59);
  ring(el, cx, cy, 952 * 0.102, h.h * 0.24, T(id, "under connectors"), 12);
  const rows = add(el, `<div class="abs cardw" style="${px(64, 540, 952, 260)}padding:10px 26px">
    ${row("jira", "Atlassian", "Jira and Confluence · Connector", btn("Connect", "dark"))}
    ${row("slack", "Slack", "Connector", btn("Connect", "dark"))}</div>`);
  const bb = [...rows.querySelectorAll(".pbtn")];
  const okLater = bb.map((node) => rectOf(node));
  inn(rows, T(id, "like jira"), { y: 20 });
  [["jira", 0], ["slack", 1]].forEach(([cue, k]) => {
    const r = okLater[k];
    const okEl = add(el, `<div class="abs connected" style="${px(r.x + r.w - 170, r.y, 170, r.h)}">${icon("check", 22, "#fff")}Connected</div>`);
    pop(okEl, T(id, cue) + 0.2);
  });
  const note = add(el, `<div class="abs chip out" style="${px(64, 850, 952)}">${icon("shield", 30, "var(--cobalt)")}Claude only sees what your own account can see.</div>`);
  inn(note, T(id, "claude only sees"), { y: 14 });
}

// =====================================================================
// 14. CHECK IT WORKS
{
  const id = "check";
  const { el, s } = makeScene(id);
  header(el, id, "Everyone", `Check ${T2("it works.")}`);
  const ex = [
    ["Work on Acme website", "Working on: Acme website (Acme)", "work on", "you should see working on"],
    ["What are the open risks?", "1. Payment sandbox down until Friday<br>2. Footer copy not yet approved <span class='srcchip sm'>risk log</span>", "what are the open risks", "with its sources"],
    ["What is our plan for 2040?", "Not in the project brain yet.", "something nobody wrote down", "not in the project brain yet"],
  ];
  ex.forEach(([q, a, cq, ca], k) => {
    const y = 330 + k * 268;
    const qe = add(el, `<div class="abs" style="${px(420, y, 596)}">${bubble(q)}</div>`);
    inn(qe, T(id, cq), { x: 30, y: 0 });
    const ae = add(el, `<div class="abs ans tight" style="${px(64, y + 80, 870)}"><div class="al" style="font-size:24px">${a}</div></div>`);
    inn(ae, T(id, ca) - 0.3, { y: 16 });
    const ok = add(el, `<div class="abs ok" style="${px(950, y + 100)}">${icon("check", 24, "#fff")}</div>`);
    pop(ok, T(id, ca));
  });
}

// =====================================================================
// 15. IF YOU GET STUCK
{
  const id = "stuck";
  const { el, s } = makeScene(id);
  header(el, id, "If you get stuck", `Every step<br>${T2("has a fix.")}`);
  const fl = shot(el, "pageFlap", 64, 390, 952, false);
  inn(fl.el, T(id, "pink box"), { y: 20 });
  const ak = shot(el, "pageAsk", 64, 390 + fl.h + 30, 952, false);
  inn(ak.el, T(id, "copy the ask claude line"), { y: 20 });
  const sc = add(el, `<div class="abs chip" style="${px(64, 1010, 460)}">${icon("shot", 30)}Add a screenshot</div>`);
  pop(sc, T(id, "add a screenshot"));
  const tlc = add(el, `<div class="abs chip ink" style="${px(556, 1010, 460)}">${icon("msg", 30, "#fff")}Or send it to your tech lead</div>`);
  pop(tlc, T(id, "tech lead"));
}

// =====================================================================
// 16. CLOSE
{
  const id = "close";
  const { el, s } = makeScene(id, "var(--cobalt)");
  el.style.color = "var(--white)";
  const t1 = add(el, `<div class="abs" style="${px(64, 250, 952)}font-size:40px;font-weight:700">Every conversation starts with</div>`);
  inn(t1, s.start + 0.3, { y: 16 });
  const c1 = add(el, `<div class="abs bigchip" style="${px(64, 320, 952, 150)}">“Work on Acme website”</div>`);
  pop(c1, T(id, "work on"));
  const t2 = add(el, `<div class="abs" style="${px(64, 520, 952)}font-size:40px;font-weight:700">To add something new, say</div>`);
  inn(t2, T(id, "to add something new"), { y: 16 });
  const c2 = add(el, `<div class="abs bigchip pet" style="${px(64, 590, 952, 150)}">“Capture this”</div>`);
  pop(c2, T(id, "capture this"));
  const pg = add(el, `<div class="abs" style="${px(64, 800, 952)}text-align:center"><div style="font-size:34px;font-weight:800">Everything is on the setup page</div><div style="font-size:24px;font-weight:600;opacity:.85;margin-top:10px">claude.ai/artifact/YTrJgVzo7C8LRr4167ELPT</div></div>`);
  inn(pg, T(id, "everything in this video"), { y: 16 });
  const lg = add(el, `<div class="abs" style="${px(430, 980, 220, 87)}"><div class="lw" style="width:100%;height:100%">${window.__LOGO}</div></div>`);
  lg.querySelector("svg").style.cssText = "width:100%;height:100%";
  lg.querySelectorAll("path").forEach((p) => (p.style.fill = "var(--white)"));
  inn(lg, T(id, "setup page") + 0.3, { y: 16 });
  tl.to([lw, dx], { autoAlpha: 0, duration: 0.4 }, T(id, "setup page"));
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
