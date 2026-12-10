// Hook behaviour: block only on brain files, stay silent everywhere else, fail open on bad input.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HOOKS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "plugins", "hztl-project-brain", "hooks");
const SECRET = "API_KEY=sk-ant-abcdefghijklmnopqrstuvwx";

function run(hook, payload) {
  const input = typeof payload === "string" ? payload : JSON.stringify(payload);
  return spawnSync(process.execPath, [path.join(HOOKS, hook)], { input, encoding: "utf8" });
}
function brainRepo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "brain-hook-"));
  const w = (rel, text) => { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), text); };
  fs.mkdirSync(path.join(root, ".git"));
  w("docs/brain.yaml", "components:\n  glob: src/components/*\n");
  w("docs/INDEX.md", "---\ntitle: I\ntype: guide\nowner: x\nlast_reviewed: 2026-12-01\n---\n# I\n");
  w("docs/components/INDEX.md", "---\ntitle: C\ntype: guide\nowner: x\nlast_reviewed: 2026-12-01\n---\n<!-- brain:components:start -->\n<!-- brain:components:end -->\n");
  w("docs/decisions/README.md", "---\ntitle: D\ntype: guide\nowner: x\nlast_reviewed: 2026-12-01\n---\n<!-- brain:decisions:start -->\n<!-- brain:decisions:end -->\n");
  return root;
}
const write = (file, content) => ({ tool_name: "Write", tool_input: { file_path: file, content } });

test("secret-guard blocks a secret written into a brain doc", () => {
  const root = brainRepo();
  const r = run("secret-guard.mjs", write(path.join(root, "docs/project/environments.md"), SECRET));
  assert.equal(r.status, 2);
  assert.match(r.stderr, /secret-guard blocked/);
});

test("secret-guard blocks an Edit that adds an email to a component card", () => {
  const root = brainRepo();
  const cardFile = path.join(root, "src/components/Hero/README.md");
  fs.mkdirSync(path.dirname(cardFile), { recursive: true });
  fs.writeFileSync(cardFile, "---\ntitle: Hero\ntype: component\n---\n");
  const r = run("secret-guard.mjs", { tool_name: "Edit", tool_input: { file_path: cardFile, old_string: "x", new_string: "owner jane@client.com" } });
  assert.equal(r.status, 2);
});

test("secret-guard allows clean brain writes", () => {
  const root = brainRepo();
  const r = run("secret-guard.mjs", write(path.join(root, "docs/project/environments.md"), "API_KEY=<from vault>"));
  assert.equal(r.status, 0);
});

test("secret-guard ignores code files and repos without a brain", () => {
  const root = brainRepo();
  assert.equal(run("secret-guard.mjs", write(path.join(root, "src/config.ts"), SECRET)).status, 0);
  const plain = fs.mkdtempSync(path.join(os.tmpdir(), "plain-"));
  assert.equal(run("secret-guard.mjs", write(path.join(plain, "docs/notes.md"), SECRET)).status, 0);
});

test("hooks fail open on malformed input", () => {
  assert.equal(run("secret-guard.mjs", "not json").status, 0);
  assert.equal(run("brain-validate.mjs", "not json").status, 0);
});

test("brain-validate reports errors in the changed file and regenerates indexes", () => {
  const root = brainRepo();
  const bad = path.join(root, "docs/decisions/0001-x.md");
  fs.writeFileSync(bad, "---\ntitle: X\ntype: decision\nstatus: active\ndate: 2026-12-01\ndeciders: [PO]\n---\n[gone](nope.md)\n");
  const r = run("brain-validate.mjs", write(bad, ""));
  assert.equal(r.status, 2);
  assert.match(r.stderr, /broken link: nope\.md/);
  assert.match(fs.readFileSync(path.join(root, "docs/decisions/README.md"), "utf8"), /0001-x\.md/);
});

test("brain-validate is silent for clean brain files", () => {
  const root = brainRepo();
  const ok = path.join(root, "docs/how-to.md");
  fs.writeFileSync(ok, "---\ntitle: H\ntype: guide\nowner: x\nlast_reviewed: 2026-12-01\n---\n# H\n");
  assert.equal(run("brain-validate.mjs", write(ok, "")).status, 0);
});

test("secret-guard treats a quoted or CRLF component card exactly like the checker does", () => {
  const root = brainRepo();
  const cardFile = path.join(root, "src/components/Q/README.md");
  fs.mkdirSync(path.dirname(cardFile), { recursive: true });
  const content = `---\r\ntitle: Q\r\ntype: "component"\r\n---\r\n${SECRET}\r\n`;
  assert.equal(run("secret-guard.mjs", write(cardFile, content)).status, 2);
});
