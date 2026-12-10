# Project Brain setup video: brief

Built with the explainer-video skill (the same GSAP + Playwright + ffmpeg pipeline as `explainer/`).
Status: content plan for review. Nothing is built until the storyboard is agreed.

## Audience and purpose

- **Everyone who will use Project Brain day to day**: PMs, BAs, QA, designers, delivery managers. Not technical.
- **Two starting points in one video**: people whose company admin already installed Project Brain (most people, once rolled out), and people who have to add it themselves.
- **Purpose:** how-to. After watching, a person can set up Project Brain and check it works, without help.
- The video mirrors the setup page (https://claude.ai/artifact/YTrJgVzo7C8LRr4167ELPT) step for step, so the page is the reference and the video is the walkthrough.

## Format (agreed 2026-12-10)

| Setting | Value |
|---|---|
| Shape | 4:5 portrait, 1080x1350 |
| Structure | One video; on-screen "which part is for you" map and skip cards with real timestamps (computed from the timeline, so they stay right after the voice changes) |
| Length target | About 4 to 4.5 minutes (tutorial; every step shown) |
| Voice | Piper placeholder now (`src/voice-piper.mjs`); ElevenLabs Daniel once the picture is approved |
| Music | Eleven Music underscore after approval (same prompt as the explainer unless changed) |
| Captions | Burned-in version and a clean version |

## Credit and branding

- Horizontal theme from the skill: white scenes, cobalt open and close, petal accent, Inter, Horizontal logo top-left.
- Wordmark top-right: **PROJECT BRAIN**. No team credit and no individual names on screen.

## Screens

| Shown | How |
|---|---|
| The setup page, download button, Mac/Windows switch | **Real footage** of the live page, recorded in a controlled browser, placed in a drawn browser frame |
| Claude app: Customize, Plugins, Upload plugin, Connectors, Code tab, Allow prompt, Cowork "Use an existing folder", chat answers | **Rebuilt as simplified UI** in the video's own style, labelled once as "simplified". Reasons: the desktop app cannot be driven from here, a real recording would show personal conversations, and simplified screens do not date when menus move |
| GitHub sign-in and "Grant" for single sign-on | Rebuilt, simplified |

Example project in every screen: **Acme website** for client **Acme** (invented). Never a real client.

## Must not say or show

- No demo project (Harbourline) anywhere.
- No developer tools, Terminal or PowerShell.
- No numbers that cannot be defended; "about five minutes" is the only time claim.
- No promise that everyone has the Code tab: say "if your Claude app has a Code tab" and give the alternative.
- No real names, client names, conversations or account details.
- Do not show anyone typing a password.

## Facts the script relies on (checked)

- Menus, checked in the real app (18.57950.2, see RESEARCH.md): Plugins (left sidebar) › Add › Upload plugin; Plugins › Connectors tab; Project or folder › Add folder; Claude / Code switch at the top left.
- The Code tab exists in the desktop app on Mac and Windows and is included in Pro, Max, Team and Enterprise per the help centre; Claude Code asks before each action and cannot click inside the Claude app or type passwords.
- Claude Code following `setup/CLAUDE-CODE-SETUP.md` was verified headless on 2026-12-10 (downloads, checks, record file, then the three manual clicks).
- An admin install (org marketplace, Required) puts hztl-project-brain in everyone's Plugins; people still connect their own GitHub and need repo access.
- Every answer starts "Working on: <project> (<client>)"; unknowns get "Not in the project brain yet."
