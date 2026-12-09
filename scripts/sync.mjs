#!/usr/bin/env node
// Copies single-source files into the places that need their own copy, because skills must be
// self-contained (one skill cannot reliably load another outside Claude Code).
//
//   node scripts/sync.mjs           write the copies
//   node scripts/sync.mjs --check   exit 1 if any copy is missing or out of date (CI)
//
// Sources -> copies:
//   plugins/project-brain/standard/STANDARD.md   -> skills/*/references/standard.md
//   plugins/project-brain/standard/registry.yaml -> skills/*/references/registry.yaml
//   plugins/project-brain/lib/brain-check.mjs    -> skills/setup/assets/template/scripts/brain-check.mjs
//   plugins/project-brain/lib/brain-scan.mjs     -> skills/setup/assets/template/scripts/brain-scan.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PLUGIN = path.join(ROOT, "plugins", "project-brain");
const CHECK = process.argv.includes("--check");

const read = (p) => fs.readFileSync(p, "utf8");
const standard = read(path.join(PLUGIN, "standard", "STANDARD.md"));
const registry = read(path.join(PLUGIN, "standard", "registry.yaml"));

const targets = [];
for (const skill of fs.readdirSync(path.join(PLUGIN, "skills"), { withFileTypes: true })) {
  if (!skill.isDirectory()) continue;
  const refs = path.join(PLUGIN, "skills", skill.name, "references");
  targets.push([path.join(refs, "standard.md"), `<!-- GENERATED from plugins/project-brain/standard/STANDARD.md by scripts/sync.mjs. Do not edit. -->\n${standard}`]);
  targets.push([path.join(refs, "registry.yaml"), `# GENERATED from plugins/project-brain/standard/registry.yaml by scripts/sync.mjs. Do not edit.\n${registry}`]);
}
const tplScripts = path.join(PLUGIN, "skills", "setup", "assets", "template", "scripts");
for (const lib of ["brain-check.mjs", "brain-scan.mjs"]) targets.push([path.join(tplScripts, lib), read(path.join(PLUGIN, "lib", lib))]);

let stale = 0;
for (const [file, content] of targets) {
  const current = fs.existsSync(file) ? read(file) : null;
  if (current === content) continue;
  stale++;
  if (CHECK) console.log(`out of date: ${path.relative(ROOT, file)}`);
  else { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, content); console.log(`wrote ${path.relative(ROOT, file)}`); }
}
console.log(`sync: ${targets.length} copies, ${stale} ${CHECK ? "out of date" : "updated"}`);
process.exit(CHECK && stale ? 1 : 0);
