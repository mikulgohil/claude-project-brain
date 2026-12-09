// Copies the licensed Modern Era fonts from the Horizontal brand skill into public/fonts.
// The fonts are not committed to git (see .gitignore); run this once per machine.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dest = path.join(here, "..", "public", "fonts");
const synced = path.join(os.homedir(), ".claude", "plugins", "synced");
const candidates = fs.existsSync(synced)
  ? fs.readdirSync(synced, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => path.join(synced, d.name)).flatMap((d) =>
      fs.readdirSync(d).filter((x) => x.startsWith("horizontal-brand-formatter")).map((x) => path.join(d, x, "skills", "horizontal-brand-formatter", "assets", "fonts")))
  : [];
const src = process.env.HZTL_FONTS_DIR || candidates.find((c) => fs.existsSync(c));
if (!src) {
  console.error("Modern Era fonts not found. Set HZTL_FONTS_DIR to the folder holding ModernEra-*.otf.");
  process.exit(1);
}
fs.mkdirSync(dest, { recursive: true });
for (const f of ["ModernEra-Regular.otf", "ModernEra-Medium.otf", "ModernEra-Bold.otf", "ModernEra-Black.otf"]) {
  fs.copyFileSync(path.join(src, f), path.join(dest, f));
  console.log(`copied ${f}`);
}
