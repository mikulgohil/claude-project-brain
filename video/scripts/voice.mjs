// Builds the narration track and the timing file the video is cut to.
//
// Source of the words: ../SCRIPT.md, each scene's **Narration** block.
// For each scene, in order of preference:
//   public/audio/<id>.mp3  a recorded or ElevenLabs voice you dropped in (used as is)
//   public/audio/<id>.wav  the Piper placeholder voice, regenerated when the text changes
// Then every clip is measured with ffprobe and src/timing.json is written: scene lengths and
// caption timings. Swap the voice, run this again, and the whole video re-times itself.
// Optional: public/music.mp3 is mixed under the voice if present.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const audioDir = path.join(root, "public", "audio");
const model = process.env.PIPER_MODEL || path.join(os.homedir(), ".local", "share", "piper-voices", "en_US-lessac-medium.onnx");

const script = fs.readFileSync(path.join(root, "SCRIPT.md"), "utf8");
const scenes = [];
const re = /^## \d+\. ([a-z0-9-]+)[^\n]*\n([\s\S]*?)(?=^## \d+\. |\n---\s*\n\s*Word count|$(?![\s\S]))/gm;
for (const m of script.matchAll(re)) {
  const narration = (m[2].match(/\*\*Narration\*\*\s*\n([\s\S]*?)\n\s*\*\*Picture\*\*/) || [])[1];
  if (!narration) throw new Error(`scene ${m[1]} has no **Narration** block`);
  scenes.push({ id: m[1], text: narration.replace(/\s+/g, " ").trim() });
}
if (!scenes.length) throw new Error("no scenes found in SCRIPT.md");

fs.mkdirSync(audioDir, { recursive: true });
const duration = (file) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" }).trim());

const out = [];
for (const s of scenes) {
  const mp3 = path.join(audioDir, `${s.id}.mp3`);
  const wav = path.join(audioDir, `${s.id}.wav`);
  const stamp = path.join(audioDir, `${s.id}.wav.sha`);
  let file;
  if (fs.existsSync(mp3)) {
    file = mp3;
  } else {
    const hash = crypto.createHash("sha1").update(`${s.text}|${process.env.PIPER_LENGTH_SCALE || "1.05"}`).digest("hex");
    if (!fs.existsSync(wav) || !fs.existsSync(stamp) || fs.readFileSync(stamp, "utf8") !== hash) {
      if (!fs.existsSync(model)) throw new Error(`Piper voice not found at ${model}`);
      execFileSync("piper", ["-m", model, "-f", wav, "--sentence-silence", "0.45", "--length-scale", process.env.PIPER_LENGTH_SCALE || "1.05"], { input: s.text, stdio: ["pipe", "ignore", "ignore"] });
      fs.writeFileSync(stamp, hash);
      console.log(`voiced ${s.id}`);
    }
    file = wav;
  }
  const seconds = duration(file);
  // Captions: split into sentences, timed in proportion to their length (the voice reads at a steady pace).
  const sentences = s.text.match(/[^.!?]+[.!?]+["'\u201d\u2019)]*(\s|$)/g)?.map((x) => x.trim()) ?? [s.text];
  const total = sentences.reduce((n, x) => n + x.length, 0);
  let t = 0;
  const captions = sentences.map((x) => {
    const len = (x.length / total) * seconds;
    const c = { text: x, start: +t.toFixed(2), end: +(t + len).toFixed(2) };
    t += len;
    return c;
  });
  out.push({ id: s.id, audio: `audio/${path.basename(file)}`, seconds: +seconds.toFixed(2), captions });
}

const music = fs.existsSync(path.join(root, "public", "music.mp3"));
const logo = ["logo.svg", "logo.png"].find((f) => fs.existsSync(path.join(root, "public", f))) ?? null;
fs.writeFileSync(path.join(root, "src", "timing.json"), JSON.stringify({ music, logo, scenes: out }, null, 2) + "\n");
const totalSec = out.reduce((n, s) => n + s.seconds, 0);
console.log(`${out.length} scenes, ${Math.floor(totalSec / 60)}m ${Math.round(totalSec % 60)}s of narration${music ? ", with music" : ""}`);
