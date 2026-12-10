// Tests for the brain checker and scanner. Run: node --test tests/
// Each case reproduces a defect found in the 2026-12-09 expert review, or covers a v0.2 feature.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { runCheck, parseYaml, parseFrontmatter, globToRegex, validDate } from "../plugins/hztl-project-brain/lib/brain-check.mjs";
import { scanText } from "../plugins/hztl-project-brain/lib/brain-scan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CHECKER = path.join(HERE, "..", "plugins", "hztl-project-brain", "lib", "brain-check.mjs");
const TODAY = new Date("2026-12-09T12:00:00Z");

const fm = (o) => `---\n${Object.entries(o).map(([k, v]) => `${k}: ${v}`).join("\n")}\n---\n\n# x\n`;
const guide = (title) => fm({ title, type: "guide", owner: "lead", last_reviewed: "2026-12-01" });

function brainFiles(prefix = "docs", glob = "src/components/*") {
  return {
    [`${prefix}/brain.yaml`]: `project:\n  name: Test\ncomponents:\n  glob: "${glob}"\nreview:\n  stale_after_days: 180\n`,
    [`${prefix}/INDEX.md`]: guide("Index"),
    [`${prefix}/project/state.md`]: `${fm({ title: "State", type: "state", last_reviewed: "2026-12-08" })}\n<!-- brain:recent-decisions:start -->\n<!-- brain:recent-decisions:end -->\n`,
    [`${prefix}/components/INDEX.md`]: `${guide("Catalogue")}\n<!-- brain:components:start -->\n<!-- brain:components:end -->\n`,
    [`${prefix}/decisions/README.md`]: `${guide("Decisions")}\n<!-- brain:decisions:start -->\n<!-- brain:decisions:end -->\n`,
  };
}
const card = (title, extra = {}) => fm({ title, type: "component", owner: "fe", status: "active", last_reviewed: "2026-12-01", ...extra });
const decision = (title, extra = {}) => fm({ title, type: "decision", status: "active", date: "2026-12-01", deciders: "[PO]", ...extra });

function repo(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "brain-test-"));
  for (const [rel, content] of Object.entries({ "CLAUDE.md": "# app\n", ...files })) {
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
  return root;
}
const check = (root, opts = {}) => runCheck({ root, today: TODAY, ...opts });
const msgs = (list) => list.map((e) => `${e.file}: ${e.msg}`).join("\n");

test("a clean brain has no errors and regenerates idempotently", () => {
  const root = repo({ ...brainFiles(), "src/components/Hero/Hero.tsx": "", "src/components/Hero/README.md": card("Hero") });
  const first = check(root, { write: true });
  assert.equal(first.errors.length, 0, msgs(first.errors));
  assert.ok(first.changed.includes("docs/components/INDEX.md"));
  const second = check(root, { write: true });
  assert.deepEqual(second.changed, []);
  assert.match(fs.readFileSync(path.join(root, "docs/components/INDEX.md"), "utf8"), /\[Hero\]\(\.\.\/\.\.\/src\/components\/Hero\/README\.md\)/);
});

test("CRLF line endings and a UTF-8 BOM keep every frontmatter key", () => {
  const crlf = decision("CRLF decision").replace(/\n/g, "\r\n");
  const root = repo({ ...brainFiles(), "docs/decisions/0001-crlf.md": crlf, "docs/decisions/0002-bom.md": `﻿${decision("BOM decision")}` });
  const res = check(root);
  assert.equal(res.errors.length, 0, msgs(res.errors));
});

test("YAML block lists and folded scalars are parsed", () => {
  const fmText = "---\ntitle: T\ntype: decision\nstatus: active\ndate: 2026-12-01\ndeciders:\n  - alice\n  - bob\nsummary: >\n  one\n  two\n---\n";
  const parsed = parseFrontmatter(fmText);
  assert.deepEqual(parsed.deciders, ["alice", "bob"]);
  assert.equal(parsed.summary, "one two");
  const root = repo({ ...brainFiles(), "docs/decisions/0001-list.md": fmText });
  assert.equal(check(root).errors.length, 0);
});

test("lists of maps parse (registry shape) and comments are ignored", () => {
  const y = parseYaml("# header\nprojects:\n  - name: Acme Site  # inline comment\n    aliases: [acme, \"acme web\"]\n    repo: org/acme\n  - name: Beta\n    repo: org/beta\n");
  assert.equal(y.projects.length, 2);
  assert.deepEqual(y.projects[0], { name: "Acme Site", aliases: ["acme", "acme web"], repo: "org/acme" });
});

test("generated tables do not count toward the INDEX budget (100 components)", () => {
  const files = brainFiles();
  for (let i = 0; i < 100; i++) {
    files[`src/components/C${i}/C${i}.tsx`] = "";
    files[`src/components/C${i}/README.md`] = card(`C${i}`);
  }
  const root = repo(files);
  const res = check(root, { write: true });
  assert.equal(res.errors.length, 0, msgs(res.errors));
  assert.equal(res.cardCount, 100);
});

test("a malformed percent link does not crash", () => {
  const root = repo({ ...brainFiles(), "docs/how-to.md": `${guide("H")}\n[pct](100%.md)\n` });
  const res = check(root);
  assert.match(msgs(res.errors), /broken link: 100%\.md/);
});

test("link checker: no false errors, and no unchecked links", () => {
  const body = [
    "[abs](/docs/INDEX.md)", "[tel](tel:123)", "[paren](a_(b).md)", "<!-- [hidden](gone.md) -->",
    "~~~", "[fenced](gone2.md)", "~~~", "[angle](<my missing.md>)", "[titled](missing-titled.md 'T')",
    "[r1]: ref-gone.md", "[escape](../../../../../../etc/passwd)",
  ].join("\n");
  const root = repo({ ...brainFiles(), "docs/a_(b).md": guide("P"), "docs/links.md": `${guide("L")}\n${body}\n` });
  const out = msgs(check(root).errors);
  assert.doesNotMatch(out, /\/docs\/INDEX\.md|tel:|a_\(b\)|(?<!-)gone\.md|gone2\.md/);
  assert.match(out, /broken link: my missing\.md/);
  assert.match(out, /broken link: missing-titled\.md/);
  assert.match(out, /broken link: ref-gone\.md/);
  assert.match(out, /link points outside the repo/);
});

test("brain.yaml: commented keys and other sections' glob keys are ignored", () => {
  const files = brainFiles();
  files["docs/brain.yaml"] = "assets:\n  glob: public/images/*\ncomponents:\n  glob: src/components/*\nreview:\n  # stale_after_days: 30\n  stale_after_days: 180\n";
  files["src/components/B/B.tsx"] = "";
  files["docs/old.md"] = fm({ title: "Old", type: "guide", owner: "x", last_reviewed: "2026-09-01" });
  const res = check(repo(files));
  const w = msgs(res.warnings);
  assert.match(w, /src\/components\/B\/README\.md: component has no card/);
  assert.doesNotMatch(w, /docs\/old\.md: stale/);
});

test("invalid, rolled-over and future dates are caught", () => {
  const root = repo({
    ...brainFiles(),
    "docs/decisions/0001-a.md": decision("A", { date: "2025-13-45" }),
    "docs/decisions/0002-b.md": decision("B", { date: "2026-02-30" }),
    "docs/decisions/0003-c.md": decision("C", { date: "2099-01-01" }),
  });
  const res = check(root);
  assert.match(msgs(res.errors), /0001-a\.md: date '2025-13-45'/);
  assert.match(msgs(res.errors), /0002-b\.md: date '2026-02-30'/);
  assert.match(msgs(res.warnings), /0003-c\.md: date 2099-01-01 is in the future/);
  assert.equal(validDate("2026-02-28"), true);
});

test("monorepo: every brain is validated and cards go to the nearest brain", () => {
  const root = repo({
    ...brainFiles("docs", "src/components/*"),
    ...brainFiles("apps/site-b/docs", "src/components/*"),
    "apps/site-b/docs/decisions/0001-b.md": decision("B", { status: "bogus" }),
    "apps/site-b/src/components/Hero/Hero.tsx": "",
    "apps/site-b/src/components/Hero/README.md": card("Hero B"),
    "src/components/Hero/Hero.tsx": "",
    "src/components/Hero/README.md": card("Hero A"),
    "storybook-static/x/README.md": card("Ghost"),
  });
  const res = check(root, { write: true });
  assert.equal(res.brains.length, 2);
  assert.match(msgs(res.errors), /apps\/site-b\/docs\/decisions\/0001-b\.md: invalid status 'bogus'/);
  const rootIdx = fs.readFileSync(path.join(root, "docs/components/INDEX.md"), "utf8");
  const bIdx = fs.readFileSync(path.join(root, "apps/site-b/docs/components/INDEX.md"), "utf8");
  assert.match(rootIdx, /Hero A/); assert.doesNotMatch(rootIdx, /Hero B|Ghost/);
  assert.match(bIdx, /Hero B/); assert.doesNotMatch(bIdx, /Hero A/);
});

test("double-star and nested globs match component folders", () => {
  assert.ok(globToRegex("packages/*/src/components/*").test("packages/ui/src/components/Hero"));
  assert.ok(globToRegex("src/components/**").test("src/components/forms/Input"));
  assert.ok(globToRegex("src/**/components/*/").test("src/a/b/components/Card"));
  assert.ok(!globToRegex("src/components/*").test("src/components/forms/Input"));
});

test("duplicate decision numbers are an error", () => {
  const root = repo({ ...brainFiles(), "docs/decisions/0001-a.md": decision("A"), "docs/decisions/0001-b.md": decision("B") });
  assert.match(msgs(check(root).errors), /duplicate decision number 0001/);
});

test("CODEOWNERS placeholders are an error", () => {
  const root = repo({ ...brainFiles(), ".github/CODEOWNERS": "/docs/ @brain-owner\n" });
  assert.match(msgs(check(root).errors), /CODEOWNERS still has a placeholder/);
});

test("secrets and emails in brain docs fail; safe examples pass", () => {
  const leaky = `${guide("Env")}\nAPI_KEY=sk-ant-abcdefghijklmnopqrstuvwx\ncontact: jane.doe@client.com\n`;
  const safe = `${guide("Env2")}\nAPI_KEY=<from vault>\nmail: someone@example.com\nremote: git@github.com:org/repo.git\n`;
  const root = repo({ ...brainFiles(), "docs/project/environments.md": leaky, "docs/project/env2.md": safe });
  const out = msgs(check(root).errors);
  assert.match(out, /environments\.md: possible API key/);
  assert.match(out, /environments\.md: possible email address/);
  assert.doesNotMatch(out, /env2\.md/);
  assert.ok(scanText("token ghp_abcdefghijklmnopqrstuvwxyz0123456789AB").some((f) => f.kind === "secret"));
});

test("table cells escape brackets and pipes", () => {
  const root = repo({ ...brainFiles(), "src/components/X/X.tsx": "", "src/components/X/README.md": card("\"A [b] | c\"") });
  check(root, { write: true });
  const idx = fs.readFileSync(path.join(root, "docs/components/INDEX.md"), "utf8");
  assert.match(idx, /\[A \\\[b\\\] \\\| c\]/);
});

test("recent decisions are generated into state.md", () => {
  const root = repo({ ...brainFiles(), "docs/decisions/0007-new.md": decision("Fresh", { date: "2026-12-05" }), "docs/decisions/0001-old.md": decision("Old", { date: "2026-01-05" }) });
  check(root, { write: true });
  const state = fs.readFileSync(path.join(root, "docs/project/state.md"), "utf8");
  assert.match(state, /2026-12-05: \[Fresh\]/);
  assert.doesNotMatch(state, /Old/);
});

test("--root without a value is a usage error, not a crash", () => {
  const r = spawnSync(process.execPath, [CHECKER, "--root"], { encoding: "utf8" });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /usage/);
});

test("no brain at all is a clear error", () => {
  const res = check(repo({}));
  assert.match(msgs(res.errors), /no project brain found/);
});

test("placeholder allowlist only accepts whole placeholder forms", () => {
  const hit = (s) => scanText(s).some((f) => f.kind === "secret");
  assert.equal(hit("password=example-RealSecret123"), true);
  assert.equal(hit("api_key: your-key-AbC123xyz!!"), true);
  assert.equal(hit("password=${DB_PASSWORD}"), false);
  assert.equal(hit("api_key: <from vault>"), false);
  assert.equal(hit("secret=********"), false);
});

test("CI scans CLAUDE.md and AGENTS.md like the hook does", () => {
  const root = repo({ ...brainFiles(), "CLAUDE.md": "# app\nAPI_KEY=sk-ant-abcdefghijklmnopqrstuvwx\n", "apps/web/AGENTS.md": "contact jane@client.com\n" });
  const out = msgs(check(root).errors);
  assert.match(out, /CLAUDE\.md: possible API key/);
  assert.match(out, /apps\/web\/AGENTS\.md: possible email address/);
});

test("a brain.yaml outside a docs folder is not a brain (same rule as the hooks)", () => {
  const root = repo({ ...brainFiles(), "notes/brain.yaml": "x: 1\n", "notes/INDEX.md": "# not a brain\n" });
  assert.equal(check(root).brains.length, 1);
});

test("drift: changed component code without a card update is flagged", () => {
  const root = repo({ ...brainFiles(), "src/components/Hero/Hero.tsx": "x", "src/components/Hero/README.md": card("Hero"), "src/components/Promo/Promo.tsx": "x", "src/components/Promo/README.md": card("Promo") });
  const res = check(root, { changedFiles: ["src/components/Hero/Hero.tsx", "src/components/Promo/Promo.tsx", "src/components/Promo/README.md", "src/components/Hero/Hero.test.tsx"] });
  const w = msgs(res.warnings);
  assert.match(w, /Hero\/README\.md: code changed in src\/components\/Hero\//);
  assert.doesNotMatch(w, /Promo\/README\.md: code changed/);
});

test("search map lists every doc and card in KEYWORDS.md", () => {
  const files = { ...brainFiles(), "docs/KEYWORDS.md": `${guide("Keywords")}\n<!-- brain:keywords:start -->\n<!-- brain:keywords:end -->\n`, "docs/decisions/0001-a.md": decision("Autoplay off", { tags: "[video, accessibility]" }), "src/components/Hero/Hero.tsx": "", "src/components/Hero/README.md": card("Hero") };
  const root = repo(files);
  check(root, { write: true });
  const kw = fs.readFileSync(path.join(root, "docs/KEYWORDS.md"), "utf8");
  assert.match(kw, /\[Autoplay off\].*decision.*video, accessibility/);
  assert.match(kw, /\[Hero\].*component/);
  assert.doesNotMatch(kw, /\[Keywords\]/);
});

test("--diff-base rejects unsafe refs", () => {
  const r = spawnSync(process.execPath, [CHECKER, "--diff-base", "main;rm -rf /"], { encoding: "utf8" });
  assert.equal(r.status, 2);
});
