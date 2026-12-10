# Project Brain setup video

A 4:5 (1080x1350) how-to video that mirrors the setup page (https://claude.ai/artifact/YTrJgVzo7C8LRr4167ELPT) for new users and for people whose admin already installed Project Brain.
Built with the explainer-video skill pipeline, copied from `../explainer/` (GSAP scenes, Playwright frame capture, ffmpeg mix).

- Brief: [BRIEF.md](BRIEF.md). Storyboard: [STORYBOARD.md](STORYBOARD.md). What the real Claude app looks like: [RESEARCH.md](RESEARCH.md).
- Narration (single source): `src/script.json`. Scenes: `page/scenes.js`. Styles: `page/index.html`.

## Screens

- `page/img/` holds **real screenshots** of the Claude desktop app (18.57950.2), taken read-only with `agent-desktop` and cropped to the main panel: the Plugins header, the Add menu, the Connectors tab, the Project or folder picker, the sidebar's menu items and the Claude/Code switch. No conversations, account, client names or warning pop-ups are in any crop.
- `page-*.png` are screenshots of the live setup page (`docs/setup-guide/index.html`).
- Plugin lists, dialogs and chat answers are rebuilt in the same style and marked "Simplified" on screen, because the real ones show personal data or could not be triggered safely.
- If the app or the page changes, retake the screenshot and keep the file name; positions inside a screenshot are given as fractions in `page/scenes.js`.

## Build

```bash
npm i                                  # or use the symlinked ../explainer/node_modules
node src/voice-piper.mjs               # placeholder voice (free, local); writes out/audio/
node src/timeline.mjs                  # word timings -> out/timeline.js
node src/render.mjs stills --scenes    # one still per scene: look at every one
node src/render.mjs video 4            # out/video-clean.mp4
node src/render.mjs captions
node src/mix.mjs                       # out/project-brain-setup.mp4 and -clean.mp4
```

Final voice and music, once the picture is approved: delete `out/audio`, run `node src/voice.mjs` (ElevenLabs, Daniel; needs `ELEVENLABS_API_KEY`) and `node src/music.mjs`, then timeline, render, captions and mix again.
The skip times on screen (for example "Skip to Check it works 3:26") are computed from the timeline, so they stay right when the voice changes.
`out/` is generated and git-ignored; never commit rendered media.
