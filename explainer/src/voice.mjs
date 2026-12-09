// Generates one narration clip per scene with ElevenLabs, keeping character timings
// so the animation and captions can sync to the spoken words.
// Cached: a scene is regenerated only if its text changed (delete out/audio to force).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const script = JSON.parse(readFileSync(join(ROOT, "src/script.json"), "utf8"));
const OUT = join(ROOT, "out/audio");
mkdirSync(OUT, { recursive: true });

const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw new Error("ELEVENLABS_API_KEY is not set");

const scenes = script.scenes;
for (let i = 0; i < scenes.length; i++) {
  const s = scenes[i];
  const jsonPath = join(OUT, `${s.id}.json`);
  if (existsSync(jsonPath) && JSON.parse(readFileSync(jsonPath, "utf8")).text === s.text) {
    console.log(`cached  ${s.id}`);
    continue;
  }
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${script.voice.id}/with-timestamps?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": key, "content-type": "application/json" },
      body: JSON.stringify({
        text: s.text,
        model_id: script.voice.model,
        previous_text: scenes[i - 1]?.text,
        next_text: scenes[i + 1]?.text,
        voice_settings: { stability: 0.55, similarity_boost: 0.8, style: 0.1, use_speaker_boost: true, speed: 0.97 },
      }),
    },
  );
  if (!res.ok) throw new Error(`${s.id}: HTTP ${res.status} ${await res.text()}`);
  const data = await res.json();
  if (!data.audio_base64 || !data.alignment) throw new Error(`${s.id}: unexpected response shape`);
  writeFileSync(join(OUT, `${s.id}.mp3`), Buffer.from(data.audio_base64, "base64"));
  writeFileSync(jsonPath, JSON.stringify({ text: s.text, alignment: data.alignment }));
  console.log(`voiced  ${s.id}`);
}
