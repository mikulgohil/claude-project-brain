# Change log

## 2026-12-09 (local)
- Summary: Initial version 0.1.0 of the Project Brain: org plugin with 11 skills, project template, zero-dependency checker and CI workflow, full README.
- Files touched: all files (initial commit).
- Decisions: see `docs/decisions/0001-architecture.md`.
- Follow-ups:
  - Pilot on one real project (README section 19).
  - Verify GitHub connector write access (branches and pull requests) from Cowork.
  - Transfer the repo to the company GitHub organisation before org-wide rollout.
  - Confirm Azure DevOps or client-owned repo coverage.

## 2026-12-09 (local) - expert review
- Summary: Six-reviewer expert review of v0.1; findings and v0.2 plan.
- Files touched: docs/reviews/2026-12-09-expert-review.md
- Decisions: proposed brain inbox (Jira) as PM write path, pending sponsor approval.
- Follow-ups: build v0.2 P0 items after approval.

## 2026-12-09 (local) - v0.2.0
- Summary: v0.2.0 built from the expert review: brain inbox write path (Jira) plus ingest skill, self-contained skills with generated references, safety rules (untrusted content, one project per session, Working on line), project registry, checker v2 (all 14 reproduced bugs fixed, monorepo brains, ** globs, secret and PII scan), read-only SHA-pinned CI, hooks (secret-guard, brain-validate), agents (brain-reviewer, card-drafter), delivery/CMS/QA/design/integrations sections, portfolio and handover skills, Microsoft 365 in harvest, QUICKSTART for non-technical users.
- Files touched: plugins/project-brain/** (standard, lib, skills, agents, hooks, template), scripts/sync.mjs, tests/, .github/workflows/plugin-ci.yml, README.md, QUICKSTART.md, docs/decisions/0002-v0.2-write-path-and-safety.md.
- Decisions: docs/decisions/0002-v0.2-write-path-and-safety.md.
- Follow-ups: pilot (README section 21); GitHub custom-connector spike; transfer repo to company org.

## 2026-12-09 (local) - security review fixes
- Summary: Fixed three findings from the automated commit security review: hook and checker now share frontmatter parsing and the brain-root rule; placeholder allowlist accepts only whole placeholder forms; CI scans CLAUDE.md and AGENTS.md.
- Files touched: plugins/project-brain/hooks/brain-files.mjs, plugins/project-brain/lib/brain-scan.mjs, plugins/project-brain/lib/brain-check.mjs (+ generated template copies), tests/.
- Decisions: a brain is only a folder named docs holding brain.yaml and INDEX.md, in both hook and CI.
- Follow-ups: none.

## 2026-12-09 (local) - visual explainer
- Summary: Added an interactive explainer page (metro-map diagram, role switcher, use cases, where-it-goes picker, lifecycle, guardrail layers, rollout and pilot checklist), published as a private claude.ai artifact.
- Files touched: docs/explainer/index.html
- Decisions: explainer replaces the text-heavy doc for onboarding audiences.
- Follow-ups: share the artifact with leadership when ready.

## 2026-12-09 (local) - v0.3.0
- Summary: Skill eval suite (11 cases, plugin eval), demo brain (Harbourline), card drift check in CI, KEYWORDS search map, write.mode switch for direct PRs, digest skill, read-only mirror for non-GitHub repos, pilot runbook, GitHub write spike guide.
- Files touched: plugins/project-brain/** (lib, standard, skills, evals, template, mirror), demo/, scripts/sync.mjs, tests/, .github/workflows/plugin-evals.yml, README.md, QUICKSTART.md, docs/guides/, docs/pilot/, docs/decisions/0003-v0.3-evals-demo-automation.md.
- Decisions: docs/decisions/0003-v0.3-evals-demo-automation.md.
- Follow-ups: run the pilot; run the GitHub write spike; publish the demo brain as its own repo if PMs should try it through the connector.

## 2026-12-09 (local) - v0.3.1 demo repo
- Summary: Published the demo brain as private repo mikulgohil/project-brain-demo and registered it, so "Work on Harbourline website" resolves through the GitHub connector.
- Files touched: plugins/project-brain/standard/registry.yaml (+ generated copies), demo/harbourline-website/docs/brain.yaml, eval fixtures, QUICKSTART.md, plugin.json.
- Decisions: demo/harbourline-website in this repo stays the source of truth; the demo repo is a copy.
- Follow-ups: copy demo changes to project-brain-demo when the demo changes.

## 2026-12-09 (local) - status doc
- Summary: Added docs/STATUS.md (done vs pending by owner); updated README status line, the visual explainer (v0.3.1 numbers, demo stop) and the Claude Doc guide.
- Files touched: docs/STATUS.md, README.md, docs/explainer/index.html, docs/log.md.
- Decisions: STATUS.md is the single live list of pending work.
- Follow-ups: see docs/STATUS.md.

## 2026-12-09 (local) - training video first cut
- Summary: Remotion training video (13 scenes, about 6.5 minutes, Horizontal brand, captions) with a Piper placeholder voice; scene lengths follow the narration so ElevenLabs MP3s re-time it automatically.
- Files touched: video/ (SCRIPT.md, README.md, scripts/, src/, package.json), docs/STATUS.md.
- Decisions: narration source is video/SCRIPT.md; fonts and audio WAVs are not committed; no logo redraw, a placeholder slot until the official file arrives.
- Follow-ups: ElevenLabs voice, music, official logo (docs/STATUS.md V1 to V4).

## 2026-12-09 (local) - training video v2 redesign
- Summary: Rebuilt the video after review ("animated slides, too much text, no story"): 4:5 portrait, story first (the Harbourline hero banner built wrong because Claude was not in the room), then three habits (name it, capture it, check it), a replay of the same week, roles and close. Official Horizontal logo on a black cover and end card. Fixed a caption splitter bug that silently dropped sentences ending in a closing quote.
- Files touched: video/SCRIPT.md, video/src/{kit,Video,Root,scenes}.tsx, video/src/timing.json, video/scripts/{voice,stills}.mjs, video/public/logo-{white,black}.svg, video/package.json, video/README.md, docs/STATUS.md.
- Decisions: motion rules from the iart-ai remotion-video and kinetic-typography skills (read, not installed): few words per beat set large, mask reveals, no chrome, verify with per-beat contact sheets before a full render. Room motif = two mirrored lively-lines quarter rings over the rectangle; Claude = Cobalt intern.
- Follow-ups: ElevenLabs voice, music, review v2 (docs/STATUS.md V1, V2, V4).

## 2026-12-09 (local) - explainer video
- Summary: Replaced the Remotion training video with a narrated explainer built with the explainer-video skill (DX Lab pipeline): 12 scenes, 3:29, for leadership and delivery teams, ElevenLabs Daniel voice and an Eleven Music underscore. Two Remotion redesigns (v2 story, v3 launch film) were rejected first.
- Files touched: explainer/ (BRIEF, STORYBOARD, README, page/, src/ including new voice-piper.mjs and music.mjs), video/ (last v3 attempt, kept for history), docs/STATUS.md, docs/log.md.
- Decisions: original script, nothing from the reference "Claude story"; picture agreed on a free Piper placeholder before spending ElevenLabs credits; DX Lab look and Horizontal colours per the skill; fixed a mix.mjs filter bug (music longer than video) here and in the skill template.
- Follow-ups: retire video/ (STATUS V5); share the rendered MP4 (V6).

## 2026-12-10 (local) - setup for non-technical users
- Summary: A colleague could not get the GitHub connector working on a clean machine, and could not make a fork private. Added a step-by-step guide with three ways to give Claude the project knowledge (GitHub connector, GitHub Desktop folder, zip folder) and no-install setup scripts for Mac and Windows that package the plugin zip for upload and place a brain folder for Cowork.
- Files touched: docs/guides/non-technical-setup.md, setup/mac/install-project-brain.command, setup/windows/install-project-brain.ps1, setup/windows/Install Project Brain.bat, .gitattributes, QUICKSTART.md, README.md, docs/log.md.
- Decisions: root cause is that project-brain-demo is private on a personal account, and only the repo owner can grant the Claude GitHub App access; forks of a public repo are always public, so a private company copy is made with GitHub Import, not a fork; scripts install nothing and never delete (an existing folder is renamed with a date); the plugin zip excludes evals/.
- Follow-ups: run the Windows script on a real Windows machine (only parse-free review so far, no PowerShell here); the paste-a-line commands work only after setup/ is pushed to main; confirm Upload plugin and Use an existing folder menu names in the pilot.

## 2026-12-10 (local) - setup checklist page
- Summary: Interactive setup checklist for non-technical users on a new laptop (Mac/Windows picker, six steps with copy buttons, plan B and C per step, troubleshooting finder, tech lead section). Published privately as the claude.ai artifact "Set up Project Brain".
- Files touched: docs/setup-guide/index.html, docs/log.md.
- Decisions: a page rather than a doc, because people tick steps and copy commands; progress lives in the viewer's browser only.
- Follow-ups: push setup/ to main before sharing (step 2 downloads it); share the artifact from its claude.ai page.

## 2026-12-10 (local) - setup page v2
- Summary: Setup page expanded after feedback that it explained too little: plain-words intro, "let Claude do it" setup prompt (no Terminal), guide-me, fix-my-problem and check-my-setup prompts, ten everyday prompts, Mac and Windows differences table, glossary, more troubleshooting.
- Files touched: docs/setup-guide/index.html, docs/guides/non-technical-setup.md, docs/log.md.
- Decisions: Mac and Windows share every Claude screen (help centre lists Cowork on both); only app install, Terminal vs PowerShell, shortcuts and security prompts differ. Prompts copy only the reader's OS wording.
- Follow-ups: the "let Claude do it" prompt depends on Cowork network egress reaching github.com, untested; push setup/ before sharing.

## 2026-12-10 (local) - developer tools in the installers
- Summary: Both installers now ask what to set up (Project Brain only, plus developer tools, or tools only) and offer a menu: Git, GitHub CLI, Node.js LTS, Vercel CLI, Claude Code, GitHub Desktop, VS Code. Setup page and guide gained a developer tools section and troubleshooting entries.
- Files touched: setup/mac/install-project-brain.command, setup/windows/install-project-brain.ps1, docs/setup-guide/index.html, docs/guides/non-technical-setup.md, docs/log.md.
- Decisions: tools are opt-in (option 1 still installs nothing); Mac uses Homebrew only for admins who say yes, else per-user installs; Node.js always the nodejs.org LTS build; Windows tries winget then per-user fallbacks; Claude Code on Windows adds Git and runs Anthropic's installer in its own process because it calls exit.
- Verified: Mac per-user installs of gh, Node.js LTS, Vercel CLI and Claude Code in a sandbox home; Windows script parses (PowerShell 7.7) and its gh and Node.js zip fallbacks download and unpack to the expected paths. Not verified: winget routes, Git and app installers on a real Windows machine, Homebrew route.

## 2026-12-10 (local) - setup rethink: downloads and a one-line assistant
- Summary: After feedback (OS choice easy to miss, prompts too long, no way to get the plugin zip), the setup page was rebuilt around two paths: six click-only steps with direct download buttons, or one line that makes Claude a setup assistant reading setup/CLAUDE-SETUP.md. A sticky bar keeps the Mac or Windows choice visible; each step has a one-line "ask Claude" helper.
- Files touched: docs/setup-guide/index.html, setup/CLAUDE-SETUP.md, scripts/build-setup-assets.sh, .github/workflows/setup-assets.yml, docs/guides/non-technical-setup.md, QUICKSTART.md, docs/log.md.
- Decisions: downloads come from a fixed "setup" release rebuilt by CI, so links never change and nobody runs a script to get the plugin; the demo zip has files at its top level so unzipping makes one named folder on both Mac and Windows; Terminal moved to developer tools and "one command for everything".
- Follow-ups: Safari auto-unzips the plugin zip (documented, Chrome or Edge recommended); whether Claude in the desktop app fetches the raw GitHub URL depends on web access, with a download-and-drag fallback; repo addresses must change if the repo moves to the company org.

## 2026-12-10 (local) - installers explain before installing
- Summary: Both installers now show a plan per tool (what it is, official source, location and size, any password or admin prompt, how to remove it) and install nothing until the person types y. They warn before Homebrew password and Windows admin prompts, and write Documents/Project Brain/What was installed.txt with undo steps for every install, PATH change and failed partial install. The Project Brain part explains itself and waits for Return. Page, assistant file and guide say the same.
- Files touched: setup/mac/install-project-brain.command, setup/windows/install-project-brain.ps1, docs/setup-guide/index.html, setup/CLAUDE-SETUP.md, docs/guides/non-technical-setup.md, docs/log.md.
- Decisions: sizes are measured on disk after installing on this Mac (Claude Code 300 MB, Node.js 200 MB, Vercel CLI 180 MB, gh 40 MB, GitHub Desktop 420 MB, Apple developer tools 2.5 GB) and shown as approximate; Windows sizes for Git and VS Code are estimates.
- Verified: Mac cancel installs nothing; yes installs gh, Node.js and Vercel CLI with matching record entries; Windows script parses and, in a sandboxed run, plans, confirms, falls back to a per-user gh download and records the PATH change.

## 2026-12-10 (local) - Claude Code does the setup; clearer downloads
- Summary: New recommended path: in the Claude app's Code tab (Claude Code, no Terminal), choose Documents and paste one line; Claude Code follows setup/CLAUDE-CODE-SETUP.md to explain, download, check, fix errors, optionally install developer tools per user, record everything, then guide the three clicks it cannot do. Download buttons redesigned as files with icon, size and a Download button, plus a confirmation after clicking.
- Files touched: setup/CLAUDE-CODE-SETUP.md, setup/CLAUDE-SETUP.md, docs/setup-guide/index.html, docs/guides/non-technical-setup.md, docs/log.md.
- Decisions: Code tab over Terminal (same Claude Code, no terminal; help centre says Mac and Windows); Claude Code never uses sudo or admin because it cannot type passwords, so tools install per user and Apple's Git installer is left to the person; plugin upload, Cowork folder and connectors stay manual because Claude Code cannot click inside the Claude app.
- Follow-ups: run the Code-tab path once on a real fresh Mac and Windows laptop; confirm the Code tab label and folder picker match the instructions.

## 2026-12-10 (local) - Claude Code setup path verified headless
- Summary: Ran real Claude Code (claude -p, Mac, acceptEdits, Bash/Read/Write/Edit/Glob/Grep only) with the one-line prompt against the live setup/CLAUDE-CODE-SETUP.md in a sandbox folder standing in for Documents, answers given in advance (Mac, demo, no tools, yes). Result: SETUP-RESULT ok in 9 turns, no permission denials, about 0.72 USD notional; it downloaded both release files, verified plugin.json at the zip top level and docs/brain.yaml, wrote a clear What was installed.txt with undo steps, listed the three Claude-app clicks and the check questions, and touched nothing outside the sandbox.
- Not verified: the interactive parts (asking its two questions, showing the plan and waiting for yes, Allow prompts in the Code tab), Windows, and the Code tab UI itself.

## 2026-12-10 (local) - setup without the demo; quick setup for admin installs
- Summary: The demo is gone from everything users see (page, both Claude instruction files, both installers, QUICKSTART, guide, download release). The page now asks "Is Project Brain already in your Claude?": yes leads to a 3-step quick setup (connect GitHub and work accounts, get repo access, say Work on <project>); no leads to the full setup (Claude Code one line, or five click steps with one download). A project-name box fills every "Work on" prompt; the check uses generic questions.
- Files touched: docs/setup-guide/index.html, setup/CLAUDE-SETUP.md, setup/CLAUDE-CODE-SETUP.md, setup/mac/install-project-brain.command, setup/windows/install-project-brain.ps1, scripts/build-setup-assets.sh, .github/workflows/setup-assets.yml, QUICKSTART.md, docs/guides/non-technical-setup.md, docs/log.md.
- Decisions: the demo stays in the repo for evals, tests and pilots, but is not part of anyone's setup; the admin route (org marketplace, Required, connectors, registry) is the intended steady state, so it gets the shortest path.

## 2026-12-10 (local) - setup wording matches the real Claude app
- Summary: Explored the Claude desktop app (18.57950.2) read-only with agent-desktop and found the setup wording out of date. Updated the page, both Claude instruction files, both installers, QUICKSTART and the guide: Plugins is in the left sidebar (no Customize), upload is Plugins > Add > Upload plugin, connectors are the Plugins > Connectors tab, folders are added under the message box with Project or folder > Add folder (no Cowork step), and Claude Code is the Claude / Code switch at the top left.
- Files touched: docs/setup-guide/index.html, setup/CLAUDE-SETUP.md, setup/CLAUDE-CODE-SETUP.md, setup/mac/install-project-brain.command, setup/windows/install-project-brain.ps1, QUICKSTART.md, docs/guides/non-technical-setup.md, setup-video/ (BRIEF, STORYBOARD, RESEARCH), docs/log.md.
- Decisions: where the GitHub connector lives was not confirmed (search and scroll could not be driven), so the wording says search Plugins > Connectors for GitHub, else look under + in the message box, else ask the admin. README keeps Cowork as the product name; only click paths changed. Screenshots of the real app stay out of git (personal and client names).
- Follow-ups: confirm the GitHub connector location; build the setup video from real screenshots cropped to the main panel.

## 2026-12-10 (local) - setup video first cut
- Summary: 4:18 setup video (4:5, Horizontal theme) built with the explainer-video pipeline in setup-video/: 16 scenes covering which part is for you, part 1 quick setup for admin installs, part 2 full setup (Claude Code or by hand), check it works, getting unstuck. Real Claude app screenshots (cropped to the main panel) and live setup-page screenshots, rebuilt lists and dialogs marked Simplified; Piper placeholder voice; skip times computed from the timeline.
- Files touched: setup-video/ (BRIEF, STORYBOARD, RESEARCH, README, src/, page/, page/img/), docs/log.md.
- Decisions: real screenshots only where they carry no personal or client data; typed text is overlaid rather than typed into the app (agent-desktop could not type into it); out/ stays untracked.
- Follow-ups: review the cut; then ElevenLabs voice and music (src/voice.mjs, src/music.mjs) and re-render.

## 2026-12-10 (local) - plugin renamed to hztl-project-brain
- Summary: The plugin id is now hztl-project-brain (folder plugins/hztl-project-brain, plugin.json and marketplace entry, skill commands /hztl-project-brain:<skill>, Claude Code install hztl-project-brain@claude-project-brain, download hztl-project-brain-plugin.zip). The product name Project Brain, the repo names (claude-project-brain, project-brain-demo) and the installer script file names are unchanged so published links keep working.
- Files touched: 106 files by a pattern replace that skipped longer names, plus plugins/ moved with git mv; generated copies re-synced (45, none out of date); setup page, both Claude instruction files, installers, build script and workflow, README, QUICKSTART, guides, runbook, explainer page, setup-video (narration says "the Project Brain plugin", screens show hztl-project-brain).
- Decisions: history entries in this log are not rewritten. Anyone who uploaded the old project-brain plugin must remove it and upload the new zip (or receive it from the admin). The old project-brain-plugin.zip release asset is removed once the new one is built.
- Verified: 32 tests pass; sync --check clean; claude plugin validate passes for the plugin and the marketplace.

## 2026-12-10 (local) - plugin 0.3.2: upload accepted by the Claude app
- Summary: Uploading the plugin in the Claude app failed: "SKILL.md description cannot contain XML tags" for ask, digest and onboard (the placeholder <project> in their descriptions), although claude plugin validate passed. Descriptions now say (project); version 0.3.2.
- Files touched: plugins/hztl-project-brain/skills/{ask,digest,onboard}/SKILL.md, plugins/hztl-project-brain/.claude-plugin/plugin.json, tests/skill-frontmatter.test.mjs, docs/log.md.
- Decisions: new test fails on any tag-like text in a skill description (proved by reintroducing <project>: it failed, then passed after the revert). Agent descriptions keep their <example> blocks, the documented agent format, which the app did not flag.
- Follow-ups: confirm the 0.3.2 upload in the Claude app.

## 2026-12-10 (local) - docs: updates, data incidents, status
- Summary: README status line (hztl-project-brain 0.3.2, setup page link), section 18 adds what to do if a secret or personal data reaches git, section 20 adds the version-bump rule, the upload check that tag-like text breaks, and how an update reaches each kind of user. STATUS.md lists the setup page, download automation, setup helpers, setup video, rename and 0.3.2, plus new pending items (A6, E5, E6, V7).
- Files touched: README.md, docs/STATUS.md, docs/log.md.

## 2026-12-10 (local) - published to Horizontal; display name
- Summary: Mikul uploaded and published 0.3.2 in the Claude app ("Your organization publishes member skills and plugins automatically"; access: available to everyone; frozen per version). The app lists it as "Hztl project brain". The setup page, both Claude instruction files and the video now use that name and tell people to add it if it is listed but not added. README section 20 adds the publish route for updates; STATUS records the publish and closes E5: the GitHub connector is on the Plugins page under Connectors (seen in the app, read-only).
- Files touched: docs/setup-guide/index.html, setup/CLAUDE-SETUP.md, setup/CLAUDE-CODE-SETUP.md, setup-video/page/scenes.js, README.md, docs/STATUS.md, docs/log.md.
- Decisions: corrects an earlier statement that member uploads stay personal; in this organisation members can publish to everyone.

## 2026-12-10 (local) - README diagram
- Summary: replaced the ASCII "How it works" block with a drawn SVG (docs/images/how-it-works.svg) in Horizontal colours; idea 2 now says the plugin is published to the whole organisation; removed a duplicate scripts/sync.mjs line from the file tree and put evals/ under the plugin.
- Files touched: README.md, docs/images/how-it-works.svg, docs/log.md.
- Decisions: hand-drawn SVG rather than an AI image, because generated images garble text; system fonts, because GitHub does not load web fonts inside SVG images.

## 2026-12-10 (local) - README why and in/out diagrams
- Summary: added two diagrams in the style of the earlier explainer art (no recording feature): section 1 "Everyone, every session, the same knowledge" with a Without it card, and section 2 "Everything in. Everything out." above the who-does-what flow.
- Files touched: README.md, docs/images/why-project-brain.svg, docs/images/everything-in-out.svg, scripts/build-readme-diagrams.py, docs/log.md.
- Decisions: only claims the plugin supports (nightly ingest, decisions/changes/approvals, sourced answers, status reports, onboarding packs, reviewed changes); edit the script and rerun it instead of hand-editing the SVGs.

## 2026-12-10 (local) - README repo map
- Summary: section 4 is now a repo-map image (plugin first, then files grouped by purpose) with the full file list folded under it; the list adds setup/, the setup and diagram build scripts, the setup-assets workflow and the video folders, and the skill count is corrected from 14 to 15.
- Files touched: README.md, docs/images/repo-map.svg, scripts/build-readme-diagrams.py, docs/log.md.

## 2026-12-10 (local) - demo removed (0.3.3)
- Summary: removed the demo from everything users see. demo/harbourline-website moved to tests/fixtures/sample-brain as test-only data for the skill evals. The shipped registry no longer lists the invented Harbourline project (every user saw it); the evals add it back with node scripts/sync.mjs --eval, which the eval workflow runs. README, STATUS, guides, repo map and the Project Brain Explained page (republished) no longer mention a demo. Plugin bumped to 0.3.3 because the registry inside it changed.
- Files touched: tests/fixtures/*, scripts/sync.mjs, .github/workflows/plugin-evals.yml, plugin.json, standard/registry.yaml and generated copies, eval fixture.sh files, README.md, docs/STATUS.md, docs/guides/*, docs/explainer/index.html, scripts/build-readme-diagrams.py, docs/images/repo-map.svg, docs/log.md.
- Follow-ups: upload and publish 0.3.3 in Claude; decide on the mikulgohil/project-brain-demo GitHub repo; the training video (video/) and leadership explainer video still use Harbourline and mention the demo.

## 2026-12-10 (local) - demo repo deletion pending
- Summary: deleting mikulgohil/project-brain-demo from the CLI failed (token lacks the delete_repo scope; the browser refresh was abandoned). Listed as A0 in STATUS for Mikul to delete in GitHub settings. Videos keep the demo for now: not in use.

## 2026-12-10 (local) - setup page in the Horizontal theme
- Summary: the setup page now uses the README diagram theme: cobalt #182fff field, ink #1e1e1e, petal accents, #cfcdc8 lines, Inter; the sticky bar keeps its own dark colours so it reads in dark mode. Layout and behaviour unchanged. Republished.
- Files touched: docs/setup-guide/index.html, docs/log.md.

## 2026-12-10 (local) - explainer page in the Horizontal theme
- Summary: Project Brain Explained now uses the README diagram theme and Inter. Metro lines: ask cobalt, capture petal, developer ink, connectors grey; interchange and rollout cobalt; Hot/Warm/Cold are cobalt/petal/grey. Text on line colours switches to dark at night where the colour lightens. Stat corrected to 11 + 33 tests. Republished (private).
- Files touched: docs/explainer/index.html, docs/log.md.

## 2026-12-11 (local) - asking teammates: Team Inbox fixed and linked (0.3.4)
- Summary: validated Team Inbox (the owner plugin mikulgohil/claude-team-inbox) live and with three reviewers. It did not work end to end: Claude Code now has db_* artifact tools, not ArtifactData, and data/users/me does not resolve, so the session check read everyone as not joined and stayed silent; the hook marked days checked before checking; the live inbox was shared with nobody; its only ask went to an empty group. Fixed in that repo (1.4.0, local commits): db_write-ready ops, saved db output for the digest, mark-checked after a real check, one-line failure notice, empty-group refusal, no-recipient and one-member warnings, Slack or Teams notice on send, answer-first page, wider secret scan plus PII warnings, repo name only, plan-and-yes before to-dos, honest trust model, one inbox per client, CLI moved from bin to lib (claude.ai refuses bin). 42 tests. Project Brain ask now offers Team Inbox when the brain has no answer, and capture takes the accepted answer.
- Files touched (this repo): plugins/hztl-project-brain/skills/ask/SKILL.md, plugin.json (0.3.4), README.md, docs/STATUS.md, docs/log.md.
- Follow-ups: push Team Inbox and update the installed plugin; run /team-inbox:update-page on the live inbox; share the inbox with the team as Contributor; cancel or reassign the stuck example ask VH4CH5; test with a second account; upload 0.3.4 (instead of 0.3.3) in Claude.

## 2026-12-11 (local) - Claude ecosystem fit
- Summary: researched which Claude-native features can replace what we built. Plugin distribution and scheduled ingest are already native; the GitHub repo stays the knowledge store (classic Projects miss the Claude Code CLI, new Projects cannot be shared yet); Claude Tag in Slack is the strongest new option for PMs asking the brain; nothing native routes a question to a named teammate, so Team Inbox stays until a Claude Tag pilot shows otherwise.
- Files touched: docs/reviews/2026-12-11-claude-ecosystem-fit.md, docs/log.md.
- Follow-ups: one-week Claude Tag pilot (needs an Owner to enable the beta); revisit when new Projects can be shared.

## 2026-12-11 (local) - Claude Tag pilot ready (0.3.5)
- Summary: following the ecosystem review, prepared a one-week Claude Tag pilot (docs/pilot/CLAUDE-TAG-PILOT.md: Owner setup, seven test messages, results sheet, decision table). Because Claude Tag is not documented to load org plugins, the CLAUDE.md section that setup installs now carries plugin-free rules (untrusted text, read order, Working on line, citations, the exact not-recorded phrase, internal content, where facts go, how to record without the plugin), and upgrade mode replaces an older section. Plugin 0.3.5.
- Files touched: plugins/hztl-project-brain/skills/setup/assets/claude-md-section.md, skills/setup/SKILL.md, plugin.json, docs/pilot/CLAUDE-TAG-PILOT.md, README.md, docs/STATUS.md, docs/log.md.
- Follow-ups: an Owner enables the beta; run setup in upgrade mode on the pilot repo; upload 0.3.5 in Claude.

## 2026-12-11 (local) - Claude Tag blocked
- Summary: a capability check in #mikul-personal-claude returned "This workspace isn't set up for Claude Tag yet"; the workspace admins will not allow it. The pilot is parked; Slack use stays on each person's own Slack connector (Team Inbox notices, Project Brain harvest and publish).
- Files touched: docs/STATUS.md, docs/reviews/2026-12-11-claude-ecosystem-fit.md, docs/pilot/CLAUDE-TAG-PILOT.md, docs/log.md.

## 2026-12-11 (local) - session closed: where to resume
- Goal this session: make Project Brain easy to set up and share (setup page, scripts, video, rename to hztl-project-brain, publish), remove the demo, add README diagrams and the Horizontal theme, make teammate questions work (Team Inbox fixed, themed per project, linked to the brain), and check what Claude itself offers.
- Done: plugin 0.3.5 built and pushed (0.3.2 published in Claude); setup page and explainer page republished; Team Inbox 1.5.0 pushed, installed and its live page updated; ecosystem review written; Claude Tag found blocked by Slack admins.
- Pending: see "Resume here" at the top of docs/STATUS.md (upload 0.3.5, pick the pilot project, share the Team Inbox page, delete the demo repo, video demo removal later).
- Blockers: Claude Tag (Slack admins); a second account for the Team Inbox two-person test.
- Key paths: docs/STATUS.md, docs/pilot/RUNBOOK.md, docs/pilot/CLAUDE-TAG-PILOT.md, docs/reviews/2026-12-11-claude-ecosystem-fit.md, ~/Developer/personal/side-projects/active/team-inbox.
- Next command: in the pilot repo, run /hztl-project-brain:setup.
