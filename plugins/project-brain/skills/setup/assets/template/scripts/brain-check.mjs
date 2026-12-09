#!/usr/bin/env node
// Project brain checker. Zero dependencies, Node 18+.
// Standard: project-brain plugin, skill "brain-standard".
//
//   node scripts/brain-check.mjs           validate; exit 1 on errors (used on pull requests)
//   node scripts/brain-check.mjs --write   also regenerate docs/components/INDEX.md and docs/decisions/README.md
//   node scripts/brain-check.mjs --report  print warnings too, as a table
//   --root <dir>                           repo root (default: current directory)

import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const REPORT = args.includes("--report");
const rootIdx = args.indexOf("--root");
const ROOT = path.resolve(rootIdx >= 0 ? args[rootIdx + 1] : ".");
const DOCS = path.join(ROOT, "docs");

const SKIP_DIRS = new Set(["node_modules", ".git", ".next", "dist", "build", "out", "coverage", ".turbo", ".vercel"]);
const TEMPLATE_FILES = new Set(["_template.md", "_card-template.md", "0000-template.md"]);
const STATUSES = new Set(["draft", "active", "deprecated", "superseded", "archived", "proposed", "rejected"]);
const REQUIRED = {
  component: ["title", "type", "owner", "status", "last_reviewed"],
  decision: ["title", "type", "status", "date", "deciders"],
  meeting: ["title", "type", "date"],
  rule: ["title", "type", "owner", "status", "last_reviewed"],
  guide: ["title", "type", "owner", "last_reviewed"],
  state: ["title", "type", "last_reviewed"],
};
const PLACEHOLDER_DATE = "YYYY-MM-DD";
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const errors = [];
const warnings = [];
const err = (file, msg) => errors.push({ file: rel(file), msg });
const warn = (file, msg) => warnings.push({ file: rel(file), msg });
function rel(p) { return path.relative(ROOT, p) || "."; }

if (!fs.existsSync(path.join(DOCS, "INDEX.md"))) {
  console.error(`No project brain found: ${rel(path.join(DOCS, "INDEX.md"))} is missing. Run /project-brain:setup.`);
  process.exit(1);
}

// ---------- config from docs/brain.yaml (minimal reader, no YAML dependency) ----------
const brainYaml = readSafe(path.join(DOCS, "brain.yaml"));
const staleDays = Number((brainYaml.match(/stale_after_days:\s*(\d+)/) || [])[1] || 180);
const componentGlob = ((brainYaml.match(/^\s*glob:\s*["']?([^"'\n#]+)["']?/m) || [])[1] || "").trim();

// ---------- collect files ----------
function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(path.join(dir, entry.name), out);
    } else if (entry.name.endsWith(".md")) {
      out.push(path.join(dir, entry.name));
    }
  }
  return out;
}
const allMd = walk(ROOT);
const docs = [];
for (const file of allMd) {
  if (TEMPLATE_FILES.has(path.basename(file))) continue;
  const text = readSafe(file);
  const fm = parseFrontmatter(text);
  const inDocs = file.startsWith(DOCS + path.sep);
  const isCard = path.basename(file) === "README.md" && fm?.type === "component";
  if (inDocs || isCard) docs.push({ file, text, fm, inDocs, isCard });
}

// ---------- per-doc checks ----------
const today = new Date();
for (const d of docs) {
  const { file, text, fm } = d;
  const inArchive = file.includes(`${path.sep}docs${path.sep}archive${path.sep}`);
  if (!fm) { err(file, "missing frontmatter (--- title/type ... ---)"); continue; }
  const type = fm.type;
  if (!type) err(file, "frontmatter has no 'type'");
  else if (!REQUIRED[type]) err(file, `unknown type '${type}' (use: ${Object.keys(REQUIRED).join(", ")})`);
  else for (const key of REQUIRED[type]) if (!fm[key]) err(file, `missing required field '${key}' for type ${type}`);

  if (fm.status && !STATUSES.has(fm.status)) err(file, `invalid status '${fm.status}'`);

  for (const key of ["date", "last_reviewed"]) {
    const v = fm[key];
    if (!v) continue;
    if (v === PLACEHOLDER_DATE) warn(file, `${key} not filled in (still ${PLACEHOLDER_DATE})`);
    else if (!DATE_RE.test(v)) err(file, `${key} '${v}' is not YYYY-MM-DD`);
  }

  if (!inArchive && DATE_RE.test(fm.last_reviewed || "") && !["superseded", "archived"].includes(fm.status)) {
    const age = Math.floor((today - new Date(fm.last_reviewed)) / 86400000);
    if (age > staleDays) warn(file, `stale: last reviewed ${age} days ago (limit ${staleDays})`);
  }
  if (type === "state" && DATE_RE.test(fm.last_reviewed || "")) {
    const age = Math.floor((today - new Date(fm.last_reviewed)) / 86400000);
    if (age > 14) warn(file, `state.md is ${age} days old; run /project-brain:consolidate`);
  }
  if (fm.status === "superseded" && !fm.superseded_by) warn(file, "superseded but no 'superseded_by'");

  const lines = text.split("\n").length;
  if (path.basename(file) === "INDEX.md" && lines > 100) err(file, `INDEX.md has ${lines} lines (budget 100): add sub-indexes`);
  else if (type === "state" && lines > 80) warn(file, `state.md has ${lines} lines (budget 80)`);
  else if (lines > 300) warn(file, `${lines} lines (budget about 300): split by sub-topic`);

  checkLinks(file, text);
}

const claudeMd = path.join(ROOT, "CLAUDE.md");
if (fs.existsSync(claudeMd)) {
  const n = readSafe(claudeMd).split("\n").length;
  if (n > 150) warn(claudeMd, `CLAUDE.md has ${n} lines (budget 150)`);
} else warn(claudeMd, "no CLAUDE.md: developers' Claude Code will not find the brain");

// ---------- components without a card ----------
const cards = docs.filter((d) => d.isCard);
if (componentGlob) {
  if (componentGlob.endsWith("/*") && !componentGlob.slice(0, -2).includes("*")) {
    const base = path.join(ROOT, componentGlob.slice(0, -2));
    if (fs.existsSync(base)) {
      for (const e of fs.readdirSync(base, { withFileTypes: true })) {
        if (!e.isDirectory()) continue;
        const card = path.join(base, e.name, "README.md");
        if (!cards.some((c) => c.file === card)) warn(card, "component has no card (README.md with type: component)");
      }
    } else warn(path.join(DOCS, "brain.yaml"), `components.glob base '${componentGlob}' does not exist`);
  } else warn(path.join(DOCS, "brain.yaml"), `components.glob '${componentGlob}' not checked: only 'dir/sub/*' form is supported`);
}

// ---------- generated indexes ----------
const componentsIndex = path.join(DOCS, "components", "INDEX.md");
const componentRows = cards
  .map((c) => ({ ...c, title: c.fm.title || path.basename(path.dirname(c.file)) }))
  .sort((a, b) => a.title.localeCompare(b.title))
  .map((c) => `| [${c.title}](${toPosix(path.relative(path.dirname(componentsIndex), c.file))}) | ${cell(c.fm.summary)} | ${cell(c.fm.status)} | ${cell(c.fm.last_reviewed)} |`);
const componentsTable = [
  `${cards.length} components.`,
  "",
  "| Component | Summary | Status | Last reviewed |",
  "|---|---|---|---|",
  ...componentRows,
].join("\n");
regenerate(componentsIndex, "components", componentsTable);

const decisionsDir = path.join(DOCS, "decisions");
const decisionsIndex = path.join(decisionsDir, "README.md");
const decisionRows = docs
  .filter((d) => d.fm?.type === "decision")
  .map((d) => ({ ...d, num: (path.basename(d.file).match(/^(\d{4})-/) || [])[1] || "" }))
  .sort((a, b) => (a.num || "9999").localeCompare(b.num || "9999") || a.file.localeCompare(b.file))
  .map((d) => `| ${d.num} | [${cell(d.fm.title)}](${toPosix(path.relative(decisionsDir, d.file))}) | ${cell(d.fm.status)} | ${cell(d.fm.date)} | ${cell(d.fm.superseded_by)} |`);
const decisionsTable = [
  "| # | Decision | Status | Date | Superseded by |",
  "|---|---|---|---|---|",
  ...decisionRows,
].join("\n");
regenerate(decisionsIndex, "decisions", decisionsTable);

// ---------- output ----------
if (REPORT || errors.length) {
  const rows = [...errors.map((e) => ({ ...e, level: "ERROR" })), ...(REPORT ? warnings.map((w) => ({ ...w, level: "warn" })) : [])];
  for (const r of rows) console.log(`${r.level.padEnd(5)}  ${r.file}  ${r.msg}`);
}
console.log(`brain-check: ${docs.length} docs, ${cards.length} component cards, ${errors.length} errors, ${warnings.length} warnings${REPORT ? "" : " (use --report to list)"}`);
process.exit(errors.length ? 1 : 0);

// ---------- helpers ----------
function readSafe(file) { try { return fs.readFileSync(file, "utf8"); } catch { return ""; } }
function toPosix(p) { return p.split(path.sep).join("/"); }
function cell(v) { return v ? String(v).replace(/\|/g, "\\|") : ""; }

function parseFrontmatter(text) {
  if (!text.startsWith("---\n") && !text.startsWith("---\r\n")) return null;
  const end = text.indexOf("\n---", 3);
  if (end < 0) return null;
  const fm = {};
  for (const line of text.slice(text.indexOf("\n") + 1, end).split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim().replace(/\s+#.*$/, "");
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (v === "[]") v = "";
    fm[m[1]] = v;
  }
  return fm;
}

function checkLinks(file, text) {
  const body = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  const re = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let m;
  while ((m = re.exec(body))) {
    const target = m[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const clean = decodeURIComponent(target.split("#")[0]);
    if (!clean) continue;
    const resolved = path.resolve(path.dirname(file), clean);
    if (!fs.existsSync(resolved)) err(file, `broken link: ${target}`);
  }
}

function regenerate(file, name, content) {
  if (!fs.existsSync(file)) { warn(file, `generated index missing; restore it from the template`); return; }
  const text = readSafe(file);
  const start = `<!-- brain:${name}:start -->`;
  const end = `<!-- brain:${name}:end -->`;
  const a = text.indexOf(start);
  const b = text.indexOf(end);
  if (a < 0 || b < 0 || b < a) { err(file, `missing ${start} / ${end} markers`); return; }
  const next = `${text.slice(0, a + start.length)}\n${content}\n${text.slice(b)}`;
  if (next === text) return;
  if (WRITE) { fs.writeFileSync(file, next); console.log(`regenerated ${rel(file)}`); }
  else warn(file, "generated index is out of date (CI regenerates it on the default branch, or run --write)");
}
