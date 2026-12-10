// PreToolUse hook: block secrets and personal data from being written into project brain files.
// Fails open: any internal error exits 0 so a broken hook never blocks normal work.
// CI (brain-check.mjs) runs the same scanner, so it remains the real gate for every write path.
import { scanText } from "../lib/brain-scan.mjs";
import { readHookInput, findBrainRoot, isBrainFile, incomingText } from "./brain-files.mjs";

try {
  const input = await readHookInput();
  const toolInput = input.tool_input ?? {};
  const file = toolInput.file_path;
  if (!file) process.exit(0);
  const brainRoot = findBrainRoot(file);
  if (!brainRoot) process.exit(0);
  const text = incomingText(input.tool_name, toolInput);
  if (!text || !isBrainFile(file, brainRoot, text)) process.exit(0);

  const blocking = scanText(text).filter((f) => f.severity === "error");
  if (!blocking.length) process.exit(0);

  const list = blocking.map((f) => `- ${f.label} (${f.sample}) on line ${f.line}`).join("\n");
  process.stderr.write(
    `hztl-project-brain secret-guard blocked this write to ${file}.\n${list}\n` +
    "The brain must never hold secrets or personal data. Remove them (use variable names or roles instead) and try again.\n",
  );
  process.exit(2);
} catch {
  process.exit(0);
}
