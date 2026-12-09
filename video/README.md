# Project Brain training video

A 6 to 8 minute animated training video (Remotion), in the Horizontal brand, with narration and captions.
The words come from [SCRIPT.md](SCRIPT.md); the timing comes from the narration audio, so changing either re-times the whole video.

## First time on a machine

```bash
npm install
npm run fonts     # copies the licensed Modern Era fonts from the Horizontal brand skill (not committed)
npm run voice     # builds the narration and src/timing.json
npm run render    # writes out/project-brain-training.mp4
```

The placeholder voice is Piper (open source, runs locally) with the `en_US-lessac-medium` voice in `~/.local/share/piper-voices/`.
`npm run studio` opens a live preview to scrub through scenes.

## Change the words

Edit the **Narration** block of a scene in `SCRIPT.md`, then `npm run voice && npm run render`.
Only scenes whose text changed are re-voiced. On-screen pictures appear on the beat of each spoken sentence, so keep one idea per sentence.

## Swap in the ElevenLabs voice

1. Generate one file per scene in ElevenLabs from the same narration text.
2. Save each as `public/audio/<scene-id>.mp3` (ids are in `SCRIPT.md`, for example `public/audio/cold-open.mp3`).
3. Run `npm run voice && npm run render`.

An MP3 always wins over the Piper WAV for that scene, and every scene is re-timed to the new voice. You can swap scenes one at a time.

## Add music

Save the track as `public/music.mp3`, then `npm run voice && npm run render`. It loops under the narration at 12% volume (change `volume` in `src/Video.tsx`).

## Add the Horizontal logo

Brand rules forbid redrawing the logo. Save the official file as `public/logo.svg` or `public/logo.png`, then `npm run voice && npm run render`. It replaces the dashed placeholder on the closing card.

## Brand notes

- Fonts: Modern Era (Regular, Medium, Bold, Black). Colours: black, white, the HZTL grays, and Radiant Cobalt, Neon Petal and Fireburst as accents only.
- Status colours avoid green (not in the palette): on track is gray, at risk is Neon Petal, off track is Fireburst, always with a text label.
- All project names and numbers on screen are samples from the demo project.

## Files

| File | Purpose |
|---|---|
| `SCRIPT.md` | Narration and storyboard, the single source of the words |
| `scripts/voice.mjs` | Voices each scene, measures it, writes `src/timing.json` |
| `scripts/fonts.mjs` | Copies the brand fonts into `public/fonts/` |
| `src/scenes.tsx` | The 13 animated scenes |
| `src/Video.tsx` | Sequencing, captions, chapter label, progress line, audio |
| `src/kit.tsx` | Brand tokens and animation helpers |
