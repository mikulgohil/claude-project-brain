// Mixes narration and music (ducked under the voice), then muxes with the rendered video.
// Writes out/project-brain-explainer.mp4 (captions burned in) and out/project-brain-explainer-clean.mp4.
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "out");
const TL = JSON.parse(readFileSync(join(OUT, "timeline.json"), "utf8"));
const run = (args) => execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...args], { stdio: "inherit" });
const total = TL.total.toFixed(3);

// 1. audio: each narration clip at its start time; music faded, ducked under the voice, then loudness-normalised
const inputs = [];
const filters = [];
TL.scenes.forEach((s, i) => {
  inputs.push("-i", join(OUT, `audio/${s.id}.mp3`));
  const ms = Math.round(s.audioStart * 1000);
  filters.push(`[${i}:a]aresample=48000,adelay=${ms}|${ms}[v${i}]`);
});
const m = TL.scenes.length;
const hasMusic = existsSync(join(OUT, "audio/music.mp3"));
if (!hasMusic) {
  // placeholder stage: no music track yet, so narration only
  filters.push(`${TL.scenes.map((_, i) => `[v${i}]`).join("")}amix=inputs=${m}:normalize=0,apad,atrim=0:${total},loudnorm=I=-16:TP=-1.5:LRA=11[aout]`);
} else {
inputs.push("-i", join(OUT, "audio/music.mp3"));
filters.push(`${TL.scenes.map((_, i) => `[v${i}]`).join("")}amix=inputs=${m}:normalize=0,apad,atrim=0:${total}[vo]`);
filters.push(`[vo]asplit=2[vo1][vo2]`);
// Eleven Music tracks top out at 5 minutes. If the video is longer, repeat the middle of the track
// with a crossfade so the track's own ending still lands at the end of the video.
const musicLen = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(OUT, "audio/music.mp3")]).toString());
const XF = 6;
let musicSrc = `[${m}:a]aresample=48000,`; // trailing comma: the next filter is appended directly
if (musicLen < TL.total + 1) {
  const B = Math.min(110, musicLen / 2); // where the repeat starts in the track
  const A = TL.total + 2 + XF - (musicLen - B); // how much of the first pass to keep
  filters.push(`[${m}:a]aresample=48000,asplit=2[ma][mb]`);
  filters.push(`[ma]atrim=0:${A.toFixed(2)}[ma2];[mb]atrim=start=${B.toFixed(2)},asetpts=PTS-STARTPTS[mb2];[ma2][mb2]acrossfade=d=${XF}[mext]`);
  musicSrc = `[mext]`;
}
filters.push(
  `${musicSrc}atrim=0:${total},volume=0.30,afade=t=in:d=1.5,afade=t=out:st=${(TL.total - 3.5).toFixed(2)}:d=3.5[mu]`,
);
filters.push(`[mu][vo1]sidechaincompress=threshold=0.04:ratio=6:attack=30:release=600:makeup=1[duck]`);
filters.push(`[vo2][duck]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[aout]`);
}
run([...inputs, "-filter_complex", filters.join(";"), "-map", "[aout]", "-c:a", "pcm_s16le", "-ar", "48000", join(OUT, "mix.wav")]);

// 2. clean version: video + audio
run(["-i", join(OUT, "video-clean.mp4"), "-i", join(OUT, "mix.wav"), "-map", "0:v", "-map", "1:a",
  "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", join(OUT, "project-brain-explainer-clean.mp4")]);

// 3. captioned version: caption PNG track overlaid on the bottom band
run(["-i", join(OUT, "video-clean.mp4"), "-f", "concat", "-safe", "0", "-i", join(OUT, "captions.txt"), "-i", join(OUT, "mix.wav"),
  "-filter_complex", `[1:v]format=rgba,fps=${TL.fps}[cap];[0:v][cap]overlay=0:${TL.height - 215}:eof_action=pass:format=auto,format=yuv420p[v]`,
  "-map", "[v]", "-map", "2:a", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-c:a", "aac", "-b:a", "192k",
  "-shortest", "-movflags", "+faststart", join(OUT, "project-brain-explainer.mp4")]);
console.log("done");
