// Shared hook helpers. Hooks act ONLY on hztl-project-brain files; everywhere else they exit 0 at once,
// because a Required plugin's hooks run in every session of every developer.
import fs from "node:fs";
import path from "node:path";
import { parseFrontmatter } from "../lib/brain-check.mjs";

export async function readHookInput() {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;
  return JSON.parse(raw || "{}");
}

/** Nearest ancestor holding docs/brain.yaml AND docs/INDEX.md (the checker's rule), or null. */
export function findBrainRoot(file) {
  let dir = path.dirname(path.resolve(file));
  for (let i = 0; i < 40; i++) {
    if (fs.existsSync(path.join(dir, "docs", "brain.yaml")) && fs.existsSync(path.join(dir, "docs", "INDEX.md"))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
  return null;
}

/** Repo root: nearest ancestor with .git, else the brain root. */
export function findRepoRoot(start) {
  let dir = start;
  for (let i = 0; i < 40; i++) {
    if (fs.existsSync(path.join(dir, ".git"))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return start;
    dir = parent;
  }
  return start;
}

/** Is this write about brain content? */
export function isBrainFile(file, brainRoot, newText = "") {
  const abs = path.resolve(file);
  const base = path.basename(abs);
  if (!abs.endsWith(".md")) return false;
  if (abs.startsWith(path.join(brainRoot, "docs") + path.sep)) return true;
  if (base === "CLAUDE.md" || base === "AGENTS.md") return true;
  if (base === "README.md") {
    let current = "";
    try { current = fs.readFileSync(abs, "utf8"); } catch { /* new file */ }
    // Same parser as brain-check.mjs, so quoting, CRLF or a BOM cannot make the hook and CI disagree.
    // Also treat any README whose new text mentions "type" + "component" in frontmatter as a card.
    return parseFrontmatter(current)?.type === "component" || parseFrontmatter(newText)?.type === "component"
      || /^\s*type\s*:\s*["']?component["']?\s*$/m.test(newText);
  }
  return false;
}

/** The text a Write / Edit / MultiEdit is about to put into the file. */
export function incomingText(toolName, input) {
  if (toolName === "Write") return String(input.content ?? "");
  if (toolName === "Edit") return String(input.new_string ?? "");
  if (toolName === "MultiEdit") return (input.edits ?? []).map((e) => String(e.new_string ?? "")).join("\n");
  return "";
}
