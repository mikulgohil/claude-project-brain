# Project Brain: status and what is pending

Last updated: 2026-12-11. Plugin: `hztl-project-brain` 0.3.5 (0.3.2 is the version published in Claude).

The plugin, template, checker, hooks, agents, evals and setup are built and tested.
Everything still pending needs a person outside the code: a decision, an admin setting, or a real pilot.

## Built and verified

| Area | State | Evidence |
|---|---|---|
| Org plugin `hztl-project-brain` (15 skills, 2 agents, 2 hooks) | Built, 0.3.5 (no sample project in the registry; `ask` hands unanswered questions to Team Inbox; the repo's `CLAUDE.md` section works for Claudes without the plugin) | `claude plugin validate` passes; renamed from `project-brain` on 2026-12-10 |
| Checker, hooks and upload check | Built | 33 automated tests pass in plugin CI, including a check that skill descriptions have no tag-like text (the Claude app refuses such uploads; 0.3.1 failed upload for this reason, 0.3.2 fixes it) |
| Skill behaviour | Built | 11 skill evals pass (`claude plugin eval`, run 2026-12-09, about $3 at list price) |
| Project template and setup | Built | A fresh install checks with 0 errors |
| Docs | Built | README, QUICKSTART, pilot runbook, guides, decisions 0001-0003, expert review |
| Visual explainer | Published (private) | claude.ai artifact "Project Brain Explained" (republished 2026-12-10: new plugin name, no demo) |
| Setup page | Published (public) | [Set up Project Brain](https://claude.ai/artifact/YTrJgVzo7C8LRr4167ELPT): quick setup for admin installs, full setup by Claude Code or by hand; menus checked against the Claude app 18.57950.2 |
| Published in Claude | Done, 2026-12-10 | 0.3.2 uploaded and published to everyone at Horizontal (member publishing is on); listed as **Hztl project brain** on the Plugins page. New versions: upload and publish again (README section 20) |
| Plugin download | Automatic | `setup-assets` workflow rebuilds `hztl-project-brain-plugin.zip` on the `setup` release on every relevant push |
| Setup helpers | Built | `setup/CLAUDE-SETUP.md` (chat guide), `setup/CLAUDE-CODE-SETUP.md` (Claude Code does it; verified headless), Mac and Windows installers with an explain-first developer tools menu |
| Setup video | First cut | `setup-video/`, 4:20, 4:5, real app screenshots, Piper placeholder voice |
| Explainer video | Final, approved | `explainer/`, 3:29, 4:5, for leadership and delivery teams, ElevenLabs Daniel voice and Eleven Music, DX Lab style (explainer-video skill) |

## Resume here (session closed 2026-12-11)

1. Mikul: upload and publish `hztl-project-brain` **0.3.5** in Claude (the zip is on the Desktop; to rebuild it: `bash scripts/build-setup-assets.sh <dir>`). Release note: removes the sample project, offers Team Inbox when the brain has no answer, adds plugin-free rules to the brain's CLAUDE.md.
2. Mikul: pick the pilot project (repo or local folder) and one PM plus one teammate. Then run `/hztl-project-brain:setup` in that repo and follow [pilot/RUNBOOK.md](pilot/RUNBOOK.md) (7 brain checks) plus the 4 Team Inbox checks in the 2026-12-11 log entry.
3. Mikul: share the Team Inbox page (https://claude.ai/artifact/1QeYiTXRyXKuFMExDCnfqh) with the org as Contributor; rename it to the pilot project and pick its colour in Preferences; restart Claude Code to load Team Inbox 1.5.0.
4. Mikul: delete `mikulgohil/project-brain-demo` in GitHub settings (A0).
5. Later: remove the demo (Harbourline) from `video/` and `explainer/` when the videos are used again (V8); review the setup video (V7).
6. Parked: Claude Tag pilot, blocked by the Slack workspace admins (A-T).

## Pending: decisions for the sponsor

| # | Decision | Why it matters | Blocks |
|---|---|---|---|
| D1 | Where project repos live (company GitHub, Azure DevOps, client-owned orgs) | Decides which projects need the read-only mirror | Rollout beyond GitHub projects |
| D2 | What client contracts allow in git (business rules, meeting summaries) | Some clients may forbid copies outside their systems | Setup on those projects |
| D3 | Who owns the scheduled tasks (nightly ingest, weekly digest) per project | Tasks run under one person's account and stop when they leave | Automation |
| D4 | Share the explainer page publicly, with the organisation, or keep private | It names the GitHub account and the internal process | Communication |

## Pending: org admin

| # | Task | Guide |
|---|---|---|
| A-T | ~~Claude Tag pilot~~ Blocked 2026-12-11: the Horizontal Slack workspace is not set up for Claude Tag and the workspace admins will not allow it. Revisit if that changes | [CLAUDE-TAG-PILOT.md](pilot/CLAUDE-TAG-PILOT.md) |
| A0 | Delete the old GitHub repo `mikulgohil/project-brain-demo` (no longer used; private, invented data) | github.com/mikulgohil/project-brain-demo/settings > Danger Zone > Delete this repository |
| A1 | Move `claude-project-brain` to the company GitHub organisation (private or internal) | README section 6 |
| A2 | Enable Cowork and Skills; sync the marketplace; set `hztl-project-brain` to Required for a pilot group | README section 6 |
| A3 | Enable connectors (GitHub, Atlassian, Slack, Microsoft 365 if used); approve the Claude apps in GitHub | README section 6 |
| A4 | Run the direct pull request spike | [github-write-spike.md](guides/github-write-spike.md) |
| A5 | Add a `CLAUDE_CODE_OAUTH_TOKEN` secret so the `plugin-evals` workflow can run | README section 20 |
| A6 | Tell anyone who uploaded the old `project-brain` plugin to remove it and add `hztl-project-brain` | README section 20 |

## Pending: pilot (one project, one week)

Run [the runbook](pilot/RUNBOOK.md). It settles what documentation alone cannot:

| # | Unverified until the pilot | Fallback if it fails |
|---|---|---|
| P1 | Hooks run in Cowork | CI blocks secrets on every path |
| P2 | Agents dispatch from Cowork | Skills run the same checks themselves |
| P3 | Required plugin installs into Claude Code | Developers install it with one command |
| P4 | Jira writes from Cowork (brain inbox) | Capture hands the files to the brain owner |
| P5 | Connector search is good enough on a large repo | KEYWORDS.md, indexes, or a custom knowledge connector later |
| P6 | Brain owner effort per day is sustainable | Backup owner, PM approvals, scheduled ingest |

## Pending: engineering (can be done any time)

| # | Item | Notes |
|---|---|---|
| E2 | Test the Azure DevOps mirror pipeline on a real project | Template written, never run |
| E3 | Run evals with 3 runs per case before each release | 1 run per case today; more runs show flakiness |
| E4 | Plugin icon and licence | Only if it is ever submitted to the public plugin directory |
| E5 | ~~Confirm where the GitHub connector appears~~ | Done 2026-12-10: GitHub is a connector on the Plugins page (Connectors), as the setup page and video say |
| E6 | Run the Windows installer and the Code-tab setup on real laptops | Mac installer and headless Claude Code verified; Windows and the interactive Code tab are not |

## Pending: training video

| # | Item | How |
|---|---|---|
| V5 | Retire the Remotion video | `video/` is superseded by `explainer/`, and Remotion needs a paid company licence at Horizontal's size. Delete once confirmed |
| V6 | Share the explainer | Rendered files are not committed: render from `explainer/` ([README](../explainer/README.md)) and share the MP4 |
| V7 | Review the setup video, then final voice and music | `setup-video/` ([README](../setup-video/README.md)): ElevenLabs Daniel and Eleven Music after the picture is approved |
| V8 | Remove the demo project (Harbourline) from `video/` and `explainer/` | Not in use now; needs new voice-over (ElevenLabs credits) |

## After the pilot (only if the pilot shows the need)

- A custom knowledge connector (remote MCP) if connector search is too weak on large repos.
- Claude in Slack as the PMs' front door for questions.
- Monorepo pilot with several site brains.
