// PostToolUse hook: after a brain file changes, regenerate the brain's generated blocks and report
// structural errors in that file back to Claude so it can fix them immediately.
// Uses the plugin's own checker (never a script from the repo). Fails open.
import path from "node:path";
import { runCheck } from "../lib/brain-check.mjs";
import { readHookInput, findBrainRoot, findRepoRoot, isBrainFile } from "./brain-files.mjs";

try {
  const input = await readHookInput();
  const file = input.tool_input?.file_path;
  if (!file) process.exit(0);
  const brainRoot = findBrainRoot(file);
  if (!brainRoot || !isBrainFile(file, brainRoot)) process.exit(0);

  const repoRoot = findRepoRoot(brainRoot);
  const res = runCheck({ root: repoRoot, write: true });
  const relFile = path.relative(repoRoot, path.resolve(file)).split(path.sep).join("/");
  const mine = res.errors.filter((e) => e.file === relFile);
  if (!mine.length) process.exit(0);

  process.stderr.write(
    `hztl-project-brain check found problems in ${relFile}:\n${mine.map((e) => `- ${e.msg}`).join("\n")}\n` +
    "Fix them so the brain-check CI passes.\n",
  );
  process.exit(2);
} catch {
  process.exit(0);
}
