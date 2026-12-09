# Claude Project Brain

One shared knowledge base per project, used by everyone on the team, from any Claude app.
PMs and BAs use Claude Cowork or Chat.
Developers use Claude Code.
Everyone reads and writes the same knowledge, stored in the project's own GitHub repo, organised by one standard.

> Status: v0.1.0 pilot.
> Built on documented Claude features (org plugins, skills, connectors).
> Items marked "verify in pilot" have not been tested end to end yet.

---

## Contents

1. [The problem this solves](#1-the-problem-this-solves)
2. [How it works](#2-how-it-works)
3. [What is in this repo](#3-what-is-in-this-repo)
4. [Roles](#4-roles)
5. [Setup: org admin (once)](#5-setup-org-admin-once)
6. [Setup: brain owner (once per project)](#6-setup-brain-owner-once-per-project)
7. [Daily use: PMs, BAs, QA, designers](#7-daily-use-pms-bas-qa-designers)
8. [Daily use: developers](#8-daily-use-developers)
9. [Skills reference](#9-skills-reference)
10. [Where knowledge goes](#10-where-knowledge-goes)
11. [How a project brain is organised](#11-how-a-project-brain-is-organised)
12. [Long-running projects and growing context](#12-long-running-projects-and-growing-context)
13. [Any project size](#13-any-project-size)
14. [Jira, Confluence and Slack](#14-jira-confluence-and-slack)
15. [Team rituals](#15-team-rituals)
16. [Guard rails: CI checks](#16-guard-rails-ci-checks)
17. [Security and privacy rules](#17-security-and-privacy-rules)
18. [Updating the plugin](#18-updating-the-plugin)
19. [Known limits and pilot checklist](#19-known-limits-and-pilot-checklist)
20. [FAQ](#20-faq)

---

## 1. The problem this solves

Everyone uses Claude, but each person uses it differently.
Developers use Claude Code, others use Desktop or the web app, and each person connects different tools.
Claude.ai Projects cannot be used from Claude Code, and a project with thousands of files does not fit in a Project.
Developers already keep knowledge in GitHub, but non-technical people cannot set up or navigate a repo.

The result: knowledge about the same project is split across people and tools, and nobody has the full picture.

## 2. How it works

```
             Project GitHub repo  =  the project brain
     CLAUDE.md . docs/ (state, decisions, rules, ...) . component cards
              ^                                   ^
   GitHub connector (read + PR)            local clone (git pull)
              |                                   |
     PM / BA in Cowork or Chat            Developer in Claude Code
              |                                   |
              +----  same org plugin: project-brain  ----+
                     (skills = the behaviour)
              |
     Jira . Confluence . Slack connectors (each person's own login)
```

Three ideas make it work:

1. **Knowledge lives in the project repo.** One standard layout under `docs/`, plus a short card next to each component's code.
2. **Behaviour lives in one org plugin.** The `project-brain` plugin holds the skills (ask, capture, consolidate, ...). An admin makes it "Required", so it appears automatically in Chat, Cowork and Claude Code for everyone.
3. **Changes go through pull requests.** Anyone can propose knowledge; the project's brain owner approves it. Nothing is overwritten silently.

Claude never loads the whole brain.
It reads a small map (`docs/INDEX.md`), the current state (`docs/project/state.md`), and then only the files the question needs.
That is why it works the same for a 10-component site and a 500-component platform.

## 3. What is in this repo

```
.claude-plugin/marketplace.json        org marketplace definition (admins sync this repo)
plugins/project-brain/                 the plugin
  .claude-plugin/plugin.json
  skills/
    brain-standard/                    the rulebook every skill follows
    ask/  capture/  consolidate/  harvest/  publish/  work/
    explain-component/  onboard/  setup/  health/
    setup/assets/template/             the project template that setup installs
      docs/ ...                        standard brain layout with templates
      scripts/brain-check.mjs          zero-dependency checker and index generator
      .github/workflows/brain-check.yml
      .github/CODEOWNERS
      AGENTS.md
    setup/assets/claude-md-section.md  block appended to each project's CLAUDE.md
docs/                                  design notes and change log for this repo
```

## 4. Roles

| Role | Who | Does | How often |
|---|---|---|---|
| Org admin | Claude org Owner | Enables Cowork and Skills, syncs this repo as the org marketplace, sets the plugin to Required, enables connectors | Once |
| Brain owner | Usually the project's tech lead | Runs setup in Claude Code, reviews brain pull requests, runs consolidate each sprint | Once per project, then weekly |
| Developers | Engineering team | Work normally in Claude Code; keep component cards current | Daily |
| PMs, BAs, QA, designers | Everyone else | Ask questions, capture decisions, publish reports, work with Jira from Cowork or Chat | Daily |

A project without a named brain owner will go stale.
This is a process rule, not a tooling one: make it part of the tech lead role.

## 5. Setup: org admin (once)

Requires a Claude Team or Enterprise plan and the Owner or Primary Owner role.

1. **Enable Cowork and Skills** for the organisation.
   Plugin marketplaces need both.
2. **Make this repo reachable.**
   Organisation marketplaces must sync from a **private or internal** GitHub repo.
   For production, transfer this repo to the company GitHub organisation first.
3. **Add the marketplace.**
   Organization settings > Plugins & skills > add marketplace > Sync from GitHub > enter `owner/claude-project-brain`.
   Install the Claude GitHub App on that repo when asked.
4. **Set the plugin's distribution** to **Required** (members cannot remove it) or **Installed by default**.
   Both also install it in Claude Code for anyone signed in with their Claude account.
   On Enterprise you can scope this by group.
5. **Enable connectors for the organisation:**
   - GitHub (must be able to read repos; to let PMs open pull requests it also needs write access: verify in pilot)
   - Atlassian (Jira and Confluence)
   - Slack
   Each member still connects once with their own account, so everyone only sees what they already have access to.
6. **GitHub organisation settings:** if third-party OAuth app access is restricted, approve the Claude and connector apps, otherwise private repos silently return nothing.
7. **Optional, Claude Code managed settings:** restrict marketplaces with `strictKnownMarketplaces` so only approved plugins are used.

**Testing before the admin step:** a developer with access to this private repo can install the plugin in Claude Code directly:

```
/plugin install project-brain --marketplace mikulgohil/claude-project-brain
```

## 6. Setup: brain owner (once per project)

Done by a developer in Claude Code, inside a local clone of the project repo.
PMs never do this step.

1. Open the project in Claude Code and run:
   ```
   /project-brain:setup
   ```
2. Answer the one-message interview: project name, client, Jira key and board, Confluence space and parent page, Slack channels, brain owner, where components live, monorepo or not.
3. Setup then:
   - copies the standard layout into `docs/` (never overwrites existing files);
   - fills `docs/brain.yaml`;
   - appends the project-brain section to `CLAUDE.md`;
   - drafts overview, environments, glossary and state from the code and Jira;
   - drafts a component card for every component from its code (marked `status: draft`);
   - adds `scripts/brain-check.mjs`, the CI workflow and CODEOWNERS;
   - runs the checker and opens one pull request.
4. Work through the checklist in that pull request:
   - review `overview.md`, `stakeholders.md`, `environments.md`;
   - spot-check component cards and flip reviewed ones to `status: active`;
   - enable branch protection on the default branch (require a review and the `brain-check` check);
   - let GitHub Actions push to the default branch so indexes regenerate, or regenerate locally;
   - give PMs read access to the repo, and write access if they should open pull requests.
5. Merge.
   The project is now ready for everyone.

**Existing repo with its own `docs/` folder?**
Setup keeps it, adds the brain files alongside, and links the existing docs from `docs/INDEX.md`.

**Non-code project** (discovery, audit, consulting)?
Create an empty private repo and run setup there; it becomes a brain-only repo.

## 7. Daily use: PMs, BAs, QA, designers

**First time only (2 minutes):**
1. Open Claude (Cowork or Chat).
   The Project Brain plugin is already installed.
2. Go to Connectors and click **Connect** on GitHub, Atlassian and Slack.
   Sign in with your own accounts.

**Then just talk to it:**

| You want to | Say |
|---|---|
| Start on a project | "Work on acme-site" |
| Understand something | "What does the Hero component do?" / "Why is video autoplay off?" |
| Know the status | "What's blocking the release?" (brain + live Jira + Slack) |
| Get up to speed | "Onboard me to acme-site, I'm the new BA" / "Catch me up on the last 2 weeks" |
| Record a decision | "Capture: client approved the dark footer variant today" |
| Save meeting notes | Paste the notes and say "Capture these meeting notes" |
| Turn a Slack thread into knowledge | "Capture the decision from this Slack thread: <link>" |
| Create Jira tickets | "Create tickets for the action items from today's meeting" |
| Publish a report | "Publish this week's status report to Confluence" |

Every answer cites its sources (file paths, Jira keys, Confluence pages, Slack messages).
If something is not recorded, Claude says "Not in the project brain yet" instead of guessing.
Anything you capture becomes a pull request that the brain owner approves; Jira, Confluence and Slack writes always show you a draft and wait for your "yes".

You can also call a skill directly, for example `/project-brain:ask`.

## 8. Daily use: developers

Nothing changes in your workflow.
`CLAUDE.md` points Claude Code at the brain, so it reads `docs/` when it needs project knowledge.

Keep these habits:
- When you change a component's props, CMS fields or behaviour, update its `README.md` card in the same pull request.
- When a decision is made while coding, run `/project-brain:capture`.
- `git pull` brings in knowledge that PMs captured.
- Never edit the generated indexes (`docs/components/INDEX.md`, `docs/decisions/README.md`).

## 9. Skills reference

| Skill | Who | What it does |
|---|---|---|
| `brain-standard` | Loaded by every skill | The rulebook: layout, routing, frontmatter, lifecycle, budgets, safe writes |
| `ask` | Everyone | Answers from state, then the right docs, then live Jira, Slack, Confluence; cites everything |
| `capture` | Everyone | Files notes, threads, pages and decisions in the right place; opens a pull request |
| `explain-component` | PMs, authors | Explains a component in plain language from its card |
| `onboard` | New joiners | Role-aware project tour, or a catch-up since a date |
| `work` | PMs, leads | Jira in plain language: create, comment, move, list (confirm before writes) |
| `publish` | PMs, leads | Status reports, handovers, release notes to Confluence or Slack (confirm first) |
| `harvest` | Brain owner, weekly | Scans Slack, resolved Jira and changed Confluence since last run; proposes brain updates |
| `consolidate` | Brain owner, each sprint | Rewrites state, promotes decisions, archives old material, flags contradictions |
| `health` | Brain owner | Stale, missing, oversized and contradicting knowledge, with a fix list |
| `setup` | Brain owner, once | Installs the brain into a repo (Claude Code only) |

## 10. Where knowledge goes

One fact lives in exactly one file; everything else links to it.

| Information | Goes to | Never |
|---|---|---|
| Why we chose X | `docs/decisions/NNNN-*.md` | Only in meeting notes |
| What a component does, fields, variants, gotchas | the component's `README.md` card | A central doc |
| Client or business rule | `docs/business-rules/<domain>.md` | `CLAUDE.md` |
| Meeting outcome | `docs/meetings/YYYY/` summary; decisions promoted | Raw transcript |
| Ticket status, sprint progress, bugs | Jira (docs link the key) | Copied into the repo |
| Conversations | Slack (only the resulting fact is captured) | Chat logs in the repo |
| Client-facing published documents | Confluence, generated by `publish` | Edited in two places |
| Build commands, code conventions | `CLAUDE.md` | `docs/` |
| Terms | `docs/project/glossary.md` | Redefined everywhere |
| Current focus, open questions, recent decisions | `docs/project/state.md` | Spread across files |
| Secrets, credentials, personal data | Nowhere in the repo | Anywhere in git |

## 11. How a project brain is organised

```
CLAUDE.md                     developer rules (under 150 lines), points to docs/INDEX.md
AGENTS.md                     points other AI tools to CLAUDE.md
docs/
  INDEX.md                    the map (under 100 lines)
  brain.yaml                  Jira key, Confluence space, Slack channels, owner
  project/
    state.md                  HOT: current state, rewritten each sprint
    overview.md  stakeholders.md  environments.md  glossary.md
  decisions/                  0001-*.md ... + generated README.md index
  business-rules/             content.md, forms.md, seo.md, ...
  meetings/YYYY/              summaries and monthly digests
  how-to/                     runbooks
  components/INDEX.md         generated catalogue of all component cards
  archive/YYYY-QN/            COLD: superseded and old material
src/components/Hero/README.md component card next to its code
```

Every doc has YAML frontmatter (`title`, `type`, `status`, `owner`, `last_reviewed`, ...).
The full rules are in [`plugins/project-brain/skills/brain-standard/SKILL.md`](plugins/project-brain/skills/brain-standard/SKILL.md).

## 12. Long-running projects and growing context

The risk on a 12-month project is not size; it is old and new truth mixed together.
Knowledge is kept in three temperatures:

| Tier | What | Where | Read |
|---|---|---|---|
| Hot | Current state, open questions, decisions of the last 30 days | `docs/project/state.md` | Always, first |
| Warm | Active decisions, component cards, rules, guides | `decisions/`, cards, `business-rules/`, `how-to/` | When the question needs it |
| Cold | Superseded decisions, old meeting notes | `docs/archive/` | Only for history questions |

Rules that keep it clean:
1. **Never delete, supersede.** A changed decision becomes a new decision with `supersedes:`; the old one is marked `superseded` and archived.
2. **The newest active doc wins**, and answers say which one replaced which.
3. **Consolidate every sprint** (`/project-brain:consolidate`): rewrite `state.md`, promote decisions out of meeting notes, roll meeting notes older than 60 days into monthly digests, archive superseded material, flag contradictions, all in one pull request.
4. **Harvest weekly** (`/project-brain:harvest`) so knowledge from Slack, Jira and Confluence does not get lost.

A person joining in month 9 reads `state.md`, not nine months of notes.

## 13. Any project size

Claude reads a map, then an area, then a file, so the context used per question stays roughly constant.

| Size | Structure |
|---|---|
| Small (under 20 components) | One `docs/INDEX.md` |
| Medium (around 100 components) | `INDEX.md` linking area indexes (components, decisions, rules) |
| Large (monorepo, several sites or brands) | Root brain for shared knowledge plus one brain per site under `sites/<site>/docs/`; the root index lists brains |
| Non-code project | Brain-only repo with the same layout |

The scaling rule: any folder with more than about 15 docs gets its own `INDEX.md`, and the parent index links to it rather than to individual files.
Size budgets are enforced by CI (index under 100 lines, docs under about 300, `CLAUDE.md` under 150, `state.md` under 80).

## 14. Jira, Confluence and Slack

Each system has one job, so nothing is duplicated:

| System | Owns | The brain |
|---|---|---|
| Jira | Live work: tickets, status, sprints | Links keys, never copies status |
| Slack | Day-to-day conversation | Harvests facts and decisions from it |
| Confluence | Published, client-facing pages | Publishes to it, one way |
| GitHub brain | Curated, durable project truth | Is the source |

Each project declares its connections in `docs/brain.yaml`:

```yaml
jira:       { project_key: ACME, board_id: 123 }
confluence: { space_key: ACME, publish_parent_page: 456789 }
slack:      { channels: ["#acme-dev", "#acme-client"] }
```

So "what's blocking the release?" reads `state.md`, queries Jira for project ACME, and checks the last two weeks of `#acme-dev`, then answers with all three cited.
Every write to Jira, Confluence or Slack is shown as a draft first and only sent after an explicit "yes".

## 15. Team rituals

| When | Who | Run |
|---|---|---|
| Project start | Brain owner | `/project-brain:setup` |
| After meetings | PM | "Capture these meeting notes" |
| Weekly | Brain owner | `/project-brain:harvest` |
| Sprint end | Brain owner | `/project-brain:consolidate` |
| Monthly or before handover | Brain owner | `/project-brain:health` |
| New joiner | Anyone | "Onboard me to <project>" |

Heavy skills (`setup`, `harvest`, `consolidate`) read many files and draw on the running person's Claude usage limits, so the brain owner runs them in Claude Code.

## 16. Guard rails: CI checks

`scripts/brain-check.mjs` (Node 18+, no dependencies) runs in the `brain-check` workflow.

On pull requests it **fails** on structural errors:
- missing or invalid frontmatter, unknown `type` or `status`, bad dates;
- broken relative links;
- an `INDEX.md` over 100 lines.

It **warns** (never blocks) on:
- docs not reviewed within `review.stale_after_days` (default 180);
- `state.md` older than 14 days;
- components without a card;
- oversized docs, superseded docs without `superseded_by`, out-of-date indexes.

On the default branch it regenerates `docs/components/INDEX.md` and `docs/decisions/README.md` and commits them.

Run locally:

```bash
node scripts/brain-check.mjs            # validate
node scripts/brain-check.mjs --report   # list warnings too
node scripts/brain-check.mjs --write    # regenerate indexes
```

## 17. Security and privacy rules

- No secrets, credentials or tokens in any brain file; `environments.md` lists variable names only.
- No personal contact data; `stakeholders.md` uses roles.
- Every connector uses each person's own login, so nobody sees more than they already can.
- Knowledge changes go through pull requests reviewed by the brain owner (CODEOWNERS plus branch protection).
- Skills never change code; they only write `docs/` and component cards.
- Jira, Confluence and Slack writes always need an explicit confirmation; nothing posts to client spaces or channels silently.
- Check your client contracts before storing client business rules or meeting summaries in git. If not allowed, keep them in the restricted system and link to them from the brain.

## 18. Updating the plugin

1. Change the skills in `plugins/project-brain/`.
2. Bump `version` in `plugins/project-brain/.claude-plugin/plugin.json`.
3. Merge to the default branch.
   The org marketplace re-syncs automatically when a version bump merges.
4. Template changes reach existing projects when their brain owner re-runs `/project-brain:setup` (upgrade mode only adds missing files).

Record each change in [`docs/log.md`](docs/log.md).

## 19. Known limits and pilot checklist

Not yet verified end to end:
- Whether the GitHub connector in Cowork can create branches and pull requests (if not, `capture` hands the finished files to a developer).
- How well connector search answers broad questions across a large repo; `INDEX.md`, `state.md` and the generated catalogue are designed to compensate.
- Whether skills stored inside a project repo load in Cowork through the connector; this design avoids depending on it by keeping all skills in the org plugin.
- Repos outside GitHub (Azure DevOps, client-owned organisations) need their own connector.

Pilot on one real project for one week. It passes when:
1. A PM asks five real questions in Cowork and every answer cites files.
2. A PM captures a decision and a pull request appears.
3. A developer merges it, pulls, and Claude Code answers using the new decision.
4. A PM asks about a component they have never seen and gets it right.
5. A status report is published to Confluence after one confirmation.

## 20. FAQ

**Why not Confluence as the brain?**
Developers' Claude Code works from the repo, a 100-component site's real knowledge is in its code, and docs next to code stay current.
Confluence remains the place for published, client-facing pages.

**Why not claude.ai Projects?**
Projects are not usable from Claude Code and do not scale to large repos.

**Do PMs need to learn git?**
No.
They talk to Claude; Claude creates the branch and pull request.
They need a GitHub account with access to the repo.

**Does this need the Anthropic API?**
No.
Everything runs on existing Claude seats through Anthropic's own apps, org plugins and connectors.

**What if two people capture conflicting facts?**
Both become pull requests; the brain owner resolves the conflict in review, and the loser becomes a superseded decision if it was ever accepted.

**Can it work for a project with no code?**
Yes, create a brain-only repo and run setup.
