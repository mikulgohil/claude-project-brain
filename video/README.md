# Project Brain training video

A 6 minute animated training video (Remotion), 4:5 portrait (1080 x 1350), in the Horizontal brand, with narration and captions.
It tells one story first (the Harbourline hero banner that was built wrong because Claude was not in the room), then teaches three habits: name it, capture it, check it.
The words come from [SCRIPT.md](SCRIPT.md); the timing comes from the narration audio, so changing either re-times the whole video.

## First time on a machine

```bash
npm install
npm run fonts     # copies the licensed Modern Era fonts from the Horizontal brand skill (not committed)
npm run voice     # builds the narration and src/timing.json
npm run stills    # optional: one still per narration beat, tiled per scene in out/stills/
npm run render    # writes out/project-brain-training.mp4
```

Review the contact sheets from `npm run stills` before a full render: they show every beat of every scene in seconds, where a render takes minutes.

The placeholder voice is Piper (open source, runs locally) with the `en_US-lessac-medium` voice in `~/.local/share/piper-voices/`.
`npm run studio` opens a live preview to scrub through scenes.

## Change the words

Edit the **Narration** block of a scene in `SCRIPT.md`, then `npm run voice && npm run render`.
Only scenes whose text changed are re-voiced. On-screen pictures appear on the beat of each spoken sentence, so keep one idea per sentence.

## Swap in the ElevenLabs voice

1. Generate one file per scene in ElevenLabs from the same narration text.
2. Save each as `public/audio/<scene-id>.mp3` (ids are in `SCRIPT.md`, for example `public/audio/the-week.mp3`).
3. Run `npm run voice && npm run render`.

An MP3 always wins over the Piper WAV for that scene, and every scene is re-timed to the new voice. You can swap scenes one at a time.

## Add music

Save the track as `public/music.mp3`, then `npm run voice && npm run render`. It loops under the narration at 12% volume (change `volume` in `src/Video.tsx`).

## The Horizontal logo

`public/logo-white.svg` is the official header logo from horizontaldigital.com, unchanged apart from the fill colour (`logo-black.svg` is the same mark in black).
Brand rules forbid redrawing it: replace the file, never edit the paths.
It appears on the black cover and the black end card.

## Brand notes

- Fonts: Modern Era (Regular, Medium, Bold, Black). Colours: black, white, the HZTL grays, and Radiant Cobalt, Neon Petal and Fireburst as accents only.
- Square corners everywhere, 8px grid, black text on Neon Petal and Fireburst.
- Backgrounds follow the brand hierarchy: white for content, Cobalt or Fireburst for a statement, black for the cover and close.
- The room is two mirrored lively-lines quarter rings over the rectangle; Claude is the Cobalt intern (circle over rectangle).
- No chapter labels or progress bar; each beat shows a few key words, never the caption sentence.
- All project names and numbers on screen are samples from the demo project.

## Files

| File | Purpose |
|---|---|
| `SCRIPT.md` | Narration and storyboard, the single source of the words |
| `scripts/voice.mjs` | Voices each scene, measures it, writes `src/timing.json` |
| `scripts/fonts.mjs` | Copies the brand fonts into `public/fonts/` |
| `scripts/stills.mjs` | Renders one still per narration beat and tiles a contact sheet per scene |
| `src/scenes.tsx` | The 12 animated scenes |
| `src/Video.tsx` | Cover, sequencing, captions, end card, audio |
| `src/kit.tsx` | Brand tokens and animation helpers |
