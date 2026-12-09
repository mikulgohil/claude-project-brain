# Project Brain: status and what is pending

Last updated: 2026-12-09. Plugin version: 0.3.1.

The plugin, template, checker, hooks, agents, evals and demo are built and tested.
Everything still pending needs a person outside the code: a decision, an admin setting, or a real pilot.

## Built and verified

| Area | State | Evidence |
|---|---|---|
| Org plugin (15 skills, 2 agents, 2 hooks) | Built | `claude plugin validate` passes |
| Checker and hooks | Built | 32 automated tests pass in plugin CI |
| Skill behaviour | Built | 11 skill evals pass (`claude plugin eval`, run 2026-12-09, about $3 at list price) |
| Project template and setup | Built | A fresh install checks with 0 errors |
| Demo brain | Built | [mikulgohil/project-brain-demo](https://github.com/mikulgohil/project-brain-demo), 0 errors, 0 warnings |
| Docs | Built | README, QUICKSTART, pilot runbook, guides, decisions 0001-0003, expert review |
| Visual explainer | Published (private) | claude.ai artifact "Project Brain Explained" |
| Training video | First cut rendered (placeholder voice) | `video/`, 13 scenes, about 6.5 minutes, Horizontal brand, captions |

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
| A1 | Move `claude-project-brain` and `project-brain-demo` to the company GitHub organisation (private or internal) | README section 6 |
| A2 | Enable Cowork and Skills; sync the marketplace; set `project-brain` to Required for a pilot group | README section 6 |
| A3 | Enable connectors (GitHub, Atlassian, Slack, Microsoft 365 if used); approve the Claude apps in GitHub | README section 6 |
| A4 | Run the direct pull request spike | [github-write-spike.md](guides/github-write-spike.md) |
| A5 | Add a `CLAUDE_CODE_OAUTH_TOKEN` secret so the `plugin-evals` workflow can run | README section 20 |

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
| E1 | Sync the demo folder to the demo repo automatically | Today it is a manual copy after demo changes |
| E2 | Test the Azure DevOps mirror pipeline on a real project | Template written, never run |
| E3 | Run evals with 3 runs per case before each release | 1 run per case today; more runs show flakiness |
| E4 | Plugin icon and licence | Only if it is ever submitted to the public plugin directory |

## Pending: training video

| # | Item | How |
|---|---|---|
| V1 | ElevenLabs voice | One MP3 per scene in `video/public/audio/`, then re-run voice and render ([video/README.md](../video/README.md)) |
| V2 | Music | `video/public/music.mp3` |
| V3 | Official Horizontal logo | `video/public/logo.svg` or `.png` (brand rules forbid redrawing it) |
| V4 | Review the first cut | Watch it and note scene ids to change in `video/SCRIPT.md` |

## After the pilot (only if the pilot shows the need)

- A custom knowledge connector (remote MCP) if connector search is too weak on large repos.
- Claude in Slack as the PMs' front door for questions.
- Monorepo pilot with several site brains.
