// Verify loop: render one still every STILL_STEP seconds (default 1.5) of each scene, then tile
// them into one contact sheet per scene in out/stills/. Review these before a full render.
// Usage: npm run stills [-- scene-id ...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const timing = JSON.parse(readFileSync(path.join(root, "src/timing.json"), "utf8"));
const FPS = 30, COVER = 0, XFADE = 10, LEAD = 0.6, TAIL = 1.2;
const only = process.argv.slice(2);
const out = path.join(root, "out/stills");
mkdirSync(out, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "ProjectBrain" });

let start = COVER * FPS;
for (const s of timing.scenes) {
  const len = Math.ceil((LEAD + s.seconds + TAIL) * FPS);
  if (!only.length || only.includes(s.id)) {
    const files = [];
    const step = Number(process.env.STILL_STEP || 1.5);
    for (let i = 0; (i * step + 0.8) * FPS < len; i++) {
      const f = start + Math.round((i * step + 0.8) * FPS);
      const file = path.join(out, `${s.id}-${String(i).padStart(2, "0")}.png`);
      await renderStill({ composition, serveUrl, frame: f, output: file, scale: 0.4 });
      files.push(file);
    }
    const cols = Math.min(files.length, 5);
    const rows = Math.ceil(files.length / cols);
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-pattern_type", "glob", "-i", path.join(out, `${s.id}-*.png`), "-vf", `tile=${cols}x${rows}:padding=8:color=0x787779`, "-frames:v", "1", path.join(out, `sheet-${s.id}.png`)]);
    console.log(`sheet-${s.id}.png (${files.length} beats)`);
  }
  start += len - XFADE;
}
