// Generates one Eleven Music underscore the length of the video (out/audio/music.mp3).
// Run after timeline.mjs. The prompt is recorded in BRIEF.md; change both together.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TL = JSON.parse(readFileSync(join(ROOT, "out/timeline.json"), "utf8"));
const file = join(ROOT, "out/audio/music.mp3");
if (existsSync(file) && !process.argv.includes("--force")) {
  console.log("music.mp3 exists (use --force to regenerate)");
  process.exit(0);
}
const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw new Error("ELEVENLABS_API_KEY is not set");

export const PROMPT =
  "Calm, modern corporate underscore for a product explainer video. Light electronic: soft warm synth pads, gentle plucked arpeggios, " +
  "subtle muted percussion, around 100 BPM, optimistic and focused. Steady energy with no big drops, no vocals, leaves space for a narrator. " +
  "Soft intro, a slight lift in the middle, and a clean resolved ending.";

const ms = Math.min(300000, Math.ceil(TL.total * 1000) + 2000);
const res = await fetch("https://api.elevenlabs.io/v1/music", {
  method: "POST",
  headers: { "xi-api-key": key, "content-type": "application/json" },
  body: JSON.stringify({ prompt: PROMPT, music_length_ms: ms, model_id: "music_v1" }),
});
if (!res.ok) throw new Error(`music: HTTP ${res.status} ${await res.text()}`);
const buf = Buffer.from(await res.arrayBuffer());
if (buf.length < 10000) throw new Error(`music: response too small (${buf.length} bytes), not audio`);
writeFileSync(file, buf);
console.log(`music.mp3: ${(buf.length / 1e6).toFixed(1)} MB for ${(ms / 1000).toFixed(1)} s`);
