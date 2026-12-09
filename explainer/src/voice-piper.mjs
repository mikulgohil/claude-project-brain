// Placeholder narration with Piper (free, local), written in the same shape as voice.mjs
// (out/audio/<id>.mp3 + <id>.json with ElevenLabs-style character timings), so timeline.mjs,
// the scenes and the mix work unchanged. Piper gives no timings, so they are estimated:
// speech time is spread over the characters, with fixed pauses after sentences and commas.
// Swap to the real voice later with `node src/voice.mjs` (delete out/audio first).
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const script = JSON.parse(readFileSync(join(ROOT, "src/script.json"), "utf8"));
const OUT = join(ROOT, "out/audio");
mkdirSync(OUT, { recursive: true });
const MODEL = process.env.PIPER_MODEL || join(homedir(), ".local/share/piper-voices/en_US-lessac-medium.onnx");
const SCALE = "1.08"; // a touch slower than Piper's default, closer to an ElevenLabs read
const SENT = 0.45; // --sentence-silence
const LEAD = 0.12; // Piper's leading silence

const duration = (f) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());

function estimate(text, total) {
  const c = [...text];
  const sentenceEnds = c.filter((ch, i) => /[.?!]/.test(ch) && (i === c.length - 1 || c[i + 1] === " ")).length;
  const pauseAt = (i) => (/[.?!]/.test(c[i]) && (i === c.length - 1 || c[i + 1] === " ") ? SENT : /[,:;]/.test(c[i]) ? 0.18 : 0);
  const commaPauses = c.reduce((n, _, i) => n + (pauseAt(i) === 0.18 ? 0.18 : 0), 0);
  const speech = Math.max(0.5, total - LEAD - SENT * Math.max(0, sentenceEnds - 1) - commaPauses);
  const weight = (ch) => (ch === " " ? 0.55 : 1);
  const per = speech / c.reduce((n, ch) => n + weight(ch), 0);
  const s = [], e = [];
  let t = LEAD;
  c.forEach((ch, i) => {
    s.push(+t.toFixed(3));
    t += weight(ch) * per;
    e.push(+t.toFixed(3));
    if (i < c.length - 1) t += pauseAt(i);
  });
  return { characters: c, character_start_times_seconds: s, character_end_times_seconds: e };
}

for (const s of script.scenes) {
  const jsonPath = join(OUT, `${s.id}.json`);
  if (existsSync(jsonPath)) {
    const old = JSON.parse(readFileSync(jsonPath, "utf8"));
    if (old.text === s.text && old.voice === "piper") { console.log(`cached  ${s.id}`); continue; }
  }
  const wav = join(OUT, `${s.id}.wav`);
  execFileSync("piper", ["-m", MODEL, "-f", wav, "--length-scale", SCALE, "--sentence-silence", String(SENT)], { input: s.text, stdio: ["pipe", "ignore", "ignore"] });
  const mp3 = join(OUT, `${s.id}.mp3`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", wav, "-ar", "44100", "-b:a", "128k", mp3]);
  rmSync(wav);
  writeFileSync(jsonPath, JSON.stringify({ text: s.text, voice: "piper", alignment: estimate(s.text, duration(mp3)) }));
  console.log(`voiced  ${s.id}`);
}
