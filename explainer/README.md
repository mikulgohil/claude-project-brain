# Project Brain explainer video

A 3:29 narrated, animated explainer (4:5, 1080x1350) for leadership and delivery teams: why shared project knowledge matters, what Project Brain is, and how each role uses it.
Built with the explainer-video skill (the DX Lab "Three ways to deliver" pipeline): GSAP scenes in HTML/SVG, Playwright frame capture, ElevenLabs voice and music, ffmpeg mix.

- Brief (audience, rules, status, music prompt): [BRIEF.md](BRIEF.md)
- Storyboard: [STORYBOARD.md](STORYBOARD.md)
- Narration: [src/script.json](src/script.json)

## Build

Needs Node, ffmpeg/ffprobe on PATH, and `ELEVENLABS_API_KEY` for the voice and music.

```bash
npm install && npx playwright install chromium
node src/voice.mjs               # ElevenLabs Daniel, cached per scene text (delete out/audio to force)
node src/timeline.mjs            # word timings, scene windows, caption cues
node src/music.mjs               # Eleven Music underscore, once (--force to regenerate)
node src/render.mjs stills --scenes   # check one still per scene by eye
node src/render.mjs video 4
node src/render.mjs captions
node src/mix.mjs                 # out/project-brain-explainer.mp4 (captions) and -clean.mp4
```

`node src/voice-piper.mjs` is a free local placeholder voice with estimated timings, for agreeing the picture before spending ElevenLabs credits.
Changing a sentence in `src/script.json` re-voices only that scene; animation cues follow the words (`T(scene, "phrase")` in `page/scenes.js`), and the render log lists any "missing cues".

`out/` is generated and git-ignored; never commit rendered media.
