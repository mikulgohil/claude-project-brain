# Project Brain explainer video: brief

Built with the explainer-video skill (DX Lab "Three ways to deliver" pipeline: GSAP scenes, Playwright capture, ffmpeg mix).

## Audience and purpose

- **Both audiences, one video.**
  Leadership first: why shared project knowledge matters and what is ready.
  Delivery teams second: what Project Brain is and how each role uses it day to day.
- **Purpose:** inform. The only ask is implicit in the status scene: the next step is a pilot on one live project.

## Credit and branding

- Wordmark top-right: **PROJECT BRAIN**. Horizontal logo top-left. No team credit and no individual names on screen.
- Horizontal colours in the skill's roles: cobalt primary, petal accent, white scenes, cobalt open and close.

## Must not say

- No numbers that cannot be defended (no time saved, no percentages, no team sizes).
- Nothing from the reference "Claude story" script shared earlier: no hero banner, no autoplay, no Monday/Tuesday/Thursday, no "in the room", no intern, no "smarter" closing line.
- Do not mention Recording-to-Requirements or "known / assumed / missing": not built.
- Do not claim a company-wide rollout: it has not happened.

## Status (what is true today)

| Working | Next (tag "Next" or "being built") |
|---|---|
| Plugin with skills, agents and hooks; checks in CI; a demo project (Harbourline) | Pilot on one live project; rollout to every team |

## Running examples (from the demo brain)

- Decision 0021: the contact form's newsletter box starts unticked, with the legal team's approved wording (approved 2 December).
- CR-0004: countdown timer on campaign pages.

## Sound

- Picture agreed on a Piper placeholder (`src/voice-piper.mjs`), then voiced with ElevenLabs on 2026-12-09.
- Voice: ElevenLabs Daniel (`onwK4e9ZLuTAKqWW03F9`), `eleven_multilingual_v2`, via `src/voice.mjs`.
- Music: Eleven Music `music_v1` via `src/music.mjs`, length = video + 2 s. Prompt used:

```
Calm, modern corporate underscore for a product explainer video. Light electronic: soft warm synth pads, gentle plucked arpeggios, subtle muted percussion, around 100 BPM, optimistic and focused. Steady energy with no big drops, no vocals, leaves space for a narrator. Soft intro, a slight lift in the middle, and a clean resolved ending.
```

- Final mix: -16.3 LUFS, true peak -1.5 dB, 3:29.

## Length

No fixed target. With the ElevenLabs voice it runs 3:29.
