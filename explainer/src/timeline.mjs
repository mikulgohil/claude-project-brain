// Builds out/timeline.json: absolute start time of every scene, every spoken word, and
// caption cues. The page (page/scenes.js) reads it so animation cues land on spoken words.
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const script = JSON.parse(readFileSync(join(ROOT, "src/script.json"), "utf8"));
const LEAD_IN = 0.8; // seconds of picture before the first word
const TAIL = 2.5; // seconds after the last word

const duration = (f) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());

function words(alignment, offset) {
  const { characters: c, character_start_times_seconds: s, character_end_times_seconds: e } = alignment;
  const out = [];
  let cur = null;
  for (let i = 0; i < c.length; i++) {
    if (/\s/.test(c[i])) {
      if (cur) out.push(cur), (cur = null);
      continue;
    }
    if (!cur) cur = { w: "", s: s[i] + offset, e: e[i] + offset };
    cur.w += c[i];
    cur.e = e[i] + offset;
  }
  if (cur) out.push(cur);
  // the script says "Hyper X" so the voice pronounces it clearly; captions and cues use the brand spelling
  for (let i = out.length - 2; i >= 0; i--) {
    if (out[i].w === "Hyper" && /^X\b/.test(out[i + 1].w)) {
      out.splice(i, 2, { w: "HyperX" + out[i + 1].w.slice(1), s: out[i].s, e: out[i + 1].e });
    }
  }
  return out;
}

function captions(ws) {
  const cues = [];
  let line = [];
  const flush = () => {
    if (!line.length) return;
    cues.push({ s: line[0].s, e: line.at(-1).e, text: line.map((x) => x.w).join(" ") });
    line = [];
  };
  for (const w of ws) {
    line.push(w);
    const len = line.map((x) => x.w).join(" ").length;
    if (/[.?!:]$/.test(w.w) || (/[,]$/.test(w.w) && len > 18) || len > 38) flush();
  }
  flush();
  // hold each cue until the next one starts (or a short tail), so text does not flicker
  for (let i = 0; i < cues.length; i++) {
    const next = cues[i + 1];
    cues[i].e = next ? Math.min(next.s, cues[i].e + 0.6) : cues[i].e + 0.6;
  }
  return cues;
}

let t = LEAD_IN;
const scenes = [];
const cues = [];
for (const sc of script.scenes) {
  const a = JSON.parse(readFileSync(join(ROOT, `out/audio/${sc.id}.json`), "utf8"));
  const d = duration(join(ROOT, `out/audio/${sc.id}.mp3`));
  const ws = words(a.alignment, t);
  scenes.push({ id: sc.id, audioStart: t, audioDur: d, words: ws });
  cues.push(...captions(ws));
  t += d + script.gap;
}
// scene windows: each scene owns the picture from shortly before its audio until the next scene
for (let i = 0; i < scenes.length; i++) {
  scenes[i].start = i === 0 ? 0 : scenes[i].audioStart - 0.35;
  scenes[i].end = i === scenes.length - 1 ? t - script.gap + TAIL : scenes[i + 1].audioStart - 0.35;
}
const total = scenes.at(-1).end;
const data = { fps: script.fps, width: script.width, height: script.height, total, scenes, cues };
writeFileSync(join(ROOT, "out/timeline.json"), JSON.stringify(data, null, 1));
// a script file too, so page/index.html can load it from file:// without fetch
writeFileSync(join(ROOT, "out/timeline.js"), `window.__TL = ${JSON.stringify(data)};\n`);
console.log(`total ${total.toFixed(2)}s, ${scenes.length} scenes, ${cues.length} caption cues`);
