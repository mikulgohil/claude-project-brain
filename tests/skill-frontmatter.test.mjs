// The Claude app refuses a plugin upload when a skill's description contains anything that looks
// like an XML tag ("SKILL.md description cannot contain XML tags"), although `claude plugin validate`
// accepts it. Observed 2026-12-10 with "<project>" in three descriptions. This keeps it from coming back.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKILLS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "plugins", "hztl-project-brain", "skills");

test("skill descriptions contain no XML-like tags", () => {
  const bad = [];
  for (const name of fs.readdirSync(SKILLS)) {
    const file = path.join(SKILLS, name, "SKILL.md");
    if (!fs.existsSync(file)) continue;
    const front = fs.readFileSync(file, "utf8").split("---")[1] ?? "";
    const desc = front.split(/\n(?=[a-z_]+:)/).find((block) => block.startsWith("description:")) ?? "";
    const tags = desc.match(/<[^>\n]*>/g);
    if (tags) bad.push(`${name}: ${tags.join(", ")}`);
  }
  assert.deepEqual(bad, [], `descriptions with tag-like text: ${bad.join("; ")}`);
});
