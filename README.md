# Claude Project Brain

One shared knowledge base per project, used by everyone on the team, from any Claude app.
PMs, BAs, QA, designers and delivery managers use Claude Cowork or Chat.
Developers use Claude Code.
Everyone reads the same knowledge, stored in the project's own GitHub repo and organised by one standard.

> Status: `hztl-project-brain` v0.3.5, ready for a pilot. Setup for everyone: the [setup page](https://claude.ai/artifact/YTrJgVzo7C8LRr4167ELPT). What is done and pending: [docs/STATUS.md](docs/STATUS.md). To try it, run the [pilot runbook](docs/pilot/RUNBOOK.md) on one real project.
> Built only on documented Claude features (org plugins, skills, agents, hooks, connectors) and existing seats, no API.
> Items marked "verify in pilot" have not been tested in a live Claude organisation yet.
> Non-technical users: start with [QUICKSTART.md](QUICKSTART.md); on a new computer, or if the GitHub connector will not connect, use [the setup guide](docs/guides/non-technical-setup.md).

---

## Contents

1. [The problem this solves](#1-the-problem-this-solves)
2. [How it works](#2-how-it-works)
3. [What works where: skills, agents, hooks, rules](#3-what-works-where-skills-agents-hooks-rules)
4. [What is in this repo](#4-what-is-in-this-repo)
5. [Roles](#5-roles)
6. [Setup: org admin (once)](#6-setup-org-admin-once)
7. [Setup: brain owner (once per project)](#7-setup-brain-owner-once-per-project)
8. [Daily use: everyone except developers](#8-daily-use-everyone-except-developers)
9. [Daily use: developers](#9-daily-use-developers)
10. [Skills reference](#10-skills-reference)
11. [Where knowledge goes](#11-where-knowledge-goes)
12. [How a project brain is organised](#12-how-a-project-brain-is-organised)
13. [Long-running projects](#13-long-running-projects)
14. [Any project size, monorepos](#14-any-project-size-monorepos)
15. [Jira, Confluence, Slack and Microsoft 365](#15-jira-confluence-slack-and-microsoft-365)
16. [Rituals and automation](#16-rituals-and-automation)
17. [Guardrails](#17-guardrails)
18. [Security and privacy](#18-security-and-privacy)
19. [Measuring success](#19-measuring-success)
20. [Maintaining the plugin](#20-maintaining-the-plugin)
21. [Known limits and pilot checklist](#21-known-limits-and-pilot-checklist)
22. [FAQ](#22-faq)

---

## 1. The problem this solves

Everyone uses Claude, but each person uses a different app and different connectors.
Claude.ai Projects cannot be used from Claude Code and do not fit repos with thousands of files.
Developers keep knowledge in GitHub; non-technical people cannot set up or navigate a repo.
Claude's memory is per person; there is no shared organisation memory.
So knowledge about one project is scattered across people and tools.

![Why Project Brain: project managers, BAs and QA, developers and designers all use one Project Brain, updated every night, holding decisions, changes and approvals. Without it, knowledge sits in people's heads and chats and every Claude session starts from zero](docs/images/why-project-brain.svg)

## 2. How it works

![Everything in, everything out: meeting notes, decisions, Jira, Slack, Teams and changes go into Claude and the Project Brain; out come sourced answers, status reports, onboarding packs and code with context; every session knows what was agreed, by whom and what changed](docs/images/everything-in-out.svg)

Who does what, day to day:

![How Project Brain works: the project GitHub repo is the brain; PMs read it from Chat or Cowork and suggest changes through a Jira brain inbox; developers read it in Claude Code and turn the inbox into one reviewed pull request; everyone has the same org plugin and their own connector logins](docs/images/how-it-works.svg)

Four ideas:
1. **Knowledge lives in the project repo** under one standard layout, plus a card next to each component's code.
2. **Behaviour lives in one org plugin** (`hztl-project-brain`), published to the whole organisation (an admin can also make it Required), so it appears in Chat, Cowork and Claude Code for everyone with no setup.
3. **Every change is reviewed.** Developers propose changes as pull requests. PMs propose them through a Jira **brain inbox** (the GitHub connector is read-only), and the brain owner turns the inbox into a pull request.
4. **Claude never loads the whole brain.** It reads a small map, the current state, then only the files the question needs, so it works the same for 10 or 500 components.

## 3. What works where: skills, agents, hooks, rules

| Component | Chat | Cowork | Claude Code | In this plugin |
|---|---|---|---|---|
| Skills | yes | yes | yes | 15 skills: the core of the system |
| Agents | no | yes | yes | `brain-reviewer` (read-only review), `card-drafter` (parallel card drafting) |
| Hooks | no | yes (verify in pilot) | yes | `secret-guard`, `brain-validate` |
| Connectors | yes | yes | yes | Enabled by the admin (GitHub, Atlassian, Slack, Microsoft 365) |
| `CLAUDE.md` and `.claude/rules/` | no | no | yes | Set up in each project by `setup` |
| CI checks | all paths | all paths | all paths | `brain-check` workflow in each project |

Source: claude.com/docs/plugins/platform-support.
Design rule: everything essential works with skills alone, so Chat users are safe; agents and hooks add extra safety where they run.

## 4. What is in this repo

![What is in this repo: the hztl-project-brain plugin (standard, skills, agents, hooks, lib, evals), then files to get started, to test and pilot, to build and release, and to explain and decide](docs/images/repo-map.svg)

<details>
<summary>Full file list</summary>

```
QUICKSTART.md                          one page for non-technical users
.claude-plugin/marketplace.json        org marketplace definition
plugins/hztl-project-brain/
  .claude-plugin/plugin.json           name and version
  standard/STANDARD.md                 THE rulebook (single source)
  standard/registry.yaml               project registry: names and aliases -> repo (single source)
  lib/brain-check.mjs, brain-scan.mjs  checker and secret/PII scanner (single source)
  skills/<15 skills>/SKILL.md          each with generated references/standard.md and registry.yaml
  skills/setup/assets/template/        project template installed by setup (gets generated copies of lib/)
  skills/setup/assets/                 CODEOWNERS template, CLAUDE.md section, .claude/rules/brain.md
  agents/                              brain-reviewer, card-drafter
  hooks/                               hooks.json, secret-guard, brain-validate
  evals/                               skill eval suite (claude plugin eval), fixtures generated from tests/fixtures/sample-brain
setup/                                 Mac and Windows installers, Claude setup instructions
scripts/sync.mjs                       writes the generated copies and eval fixtures; --check for CI
scripts/build-setup-assets.sh          builds the plugin zip and setup files for the setup release
scripts/build-readme-diagrams.py       draws the diagrams in docs/images/
tests/                                 checker, hook and skill-description tests (node --test)
tests/fixtures/                        invented sample brain and registry entry, used only by the evals
.github/workflows/plugin-ci.yml        sync check + tests on every change
.github/workflows/plugin-evals.yml     skill evals, run manually before a release
.github/workflows/setup-assets.yml     rebuilds the setup downloads on every change
explainer/  video/  setup-video/       explainer, training and setup videos (code; renders not committed)
docs/pilot/RUNBOOK.md                  one-week pilot plan and result sheet
docs/guides/                           setup guide, repos outside GitHub, direct-PR spike
docs/                                  decisions, reviews, status, change log, setup page
```

</details>

## 5. Roles

| Role | Does | How often |
|---|---|---|
| Org admin | Enables Cowork, Skills and connectors; syncs this repo as the org marketplace; sets the plugin to Required; maintains the registry | Once, then per new project |
| Brain owner (usually the tech lead) | Runs setup; reviews brain pull requests within 2 working days; runs ingest, harvest, consolidate | Weekly |
| Backup owner | Covers the brain owner | When needed |
| PM or BA (docs approver) | Captures knowledge; may approve `meetings/` and `delivery/` changes | Daily |
| Developers | Work in Claude Code; keep component cards current | Daily |
| QA, designers, content authors | Ask; capture QA, design and author knowledge | As needed |
| Delivery manager | Portfolio view weekly, health check monthly, handovers | Weekly |
| Client | Sees only published, non-internal Confluence pages | As published |

A project without a named brain owner and backup will go stale; make it part of the tech lead role.

## 6. Setup: org admin (once)

Requires a Claude Team or Enterprise plan and the Owner or Primary Owner role.

1. **Enable Cowork and Skills** (both are required for plugin marketplaces).
2. **Move this repo to the company GitHub organisation** as private or internal (organisation marketplaces refuse public repos).
3. **Add the marketplace:** Organization settings > Plugins & skills > Sync from GitHub > `owner/claude-project-brain`; install the Claude GitHub App when asked. It re-syncs when a version bump merges.
4. **Distribution:** set `hztl-project-brain` to **Required**. Per the docs this also installs it in Claude Code for users signed in with their Claude account. On Enterprise, roll out to a pilot group first.
5. **Connectors:** enable GitHub (read), Atlassian (Jira and Confluence, read and write), Slack, and Microsoft 365 if used (needs Global Admin consent; read-only unless write tools are enabled). Members connect once with their own accounts.
6. **GitHub organisation:** approve the Claude and connector OAuth apps if third-party access is restricted, otherwise private repos return nothing.
7. **Registry:** add each project to `plugins/hztl-project-brain/standard/registry.yaml` (setup prints the entry), run `node scripts/sync.mjs`, bump the version, merge.
8. **Developers' machines (optional, recommended):** a managed-policy `CLAUDE.md` deployed by MDM can carry "never write secrets or client personal data"; managed settings can restrict marketplaces (`strictKnownMarketplaces`).
9. **Optional:** Claude in Slack (generally available on Team and Enterprise since 2026-12-08) can be a front door for questions; evaluate it in the pilot.

Testing before the admin step, in Claude Code:

```
/plugin install hztl-project-brain --marketplace mikulgohil/claude-project-brain
```

## 7. Setup: brain owner (once per project)

In Claude Code, inside a local clone of the project repo:

```
/hztl-project-brain:setup
```

Answer one interview message (project, client, Jira, Confluence, Slack, Microsoft 365, owners, component globs, CMS, monorepo).
Setup then installs the layout, fills `docs/brain.yaml`, renders CODEOWNERS (owner, backup, docs approver, one card pattern per glob), adds the brain section to `CLAUDE.md` and `.claude/rules/brain.md`, drafts project docs, CMS notes, integrations and a card for every component (`status: draft`), adds the CI check, **checks branch protection**, and opens one pull request with a checklist.

Then:
- review the drafted docs and flip reviewed cards to `active`;
- turn on branch protection items reported as fail (PR required, code-owner review, `brain-check` status check);
- give PMs **read** access to the repo (they capture through the Jira inbox);
- fill `docs/qa/golden-questions.md`;
- send the printed registry entry to the plugin admin;
- optionally schedule `ingest` nightly and `harvest` weekly (section 16).

Run setup again later to upgrade: it only adds missing files and updates the checker and workflow.
Non-code project: create an empty private repo and run setup there.

## 8. Daily use: everyone except developers

See [QUICKSTART.md](QUICKSTART.md): connect once, name the project, ask or capture.
Every answer starts with `Working on: <project> (<client>)`, cites sources, and ends with "Was this useful?".
Captures show you the full proposed text first, then become a Jira brain inbox item the brain owner approves.

## 9. Daily use: developers

Nothing changes in your workflow.
`CLAUDE.md` and `.claude/rules/brain.md` point Claude Code at the brain and remind it to update component cards with component changes.
Hooks block secrets or personal data in brain files and report broken brain structure immediately.
`/hztl-project-brain:capture` in Claude Code opens a pull request directly.
Run `node scripts/brain-check.mjs --write` before committing brain changes (Claude Code does this itself).

## 10. Skills reference

| Skill | Who | What it does |
|---|---|---|
| `ask` | Everyone | Answers from state, then the right docs, then live Jira, Slack, Teams, Confluence; cites everything |
| `capture` | Everyone | Routes notes, threads, transcripts, approvals, risks and change requests; pull request (Code) or brain inbox (Cowork, Chat) |
| `ingest` | Brain owner | Turns brain inbox items into one reviewed pull request and closes them |
| `explain-component` | PMs, authors | Explains a component in plain language |
| `onboard` | New joiners | Role packs for PM, BA, QA, designer, developer, author, delivery manager, client; catch-ups |
| `work` | PMs, leads | Jira in plain language; each transition confirmed separately |
| `publish` | PMs, leads | Status reports, handovers, release notes to Confluence, Slack or Teams; withholds internal content |
| `harvest` | Brain owner | Proposes knowledge from Slack, Teams, Outlook, Jira, Confluence, SharePoint since the last run |
| `consolidate` | Brain owner | Refreshes state, promotes decisions, risks and approvals, digests old meetings, flags contradictions |
| `health` | Brain owner, delivery manager | Stale, missing, contradicting knowledge; adoption metrics; golden-question answer quality |
| `portfolio` | Delivery managers | RAG table across projects, never mixing project details |
| `handover` | Anyone leaving, delivery managers | Person offboarding interview and access checklist; project handover and closure |
| `setup` | Brain owner | Installs or upgrades the brain in a repo (Claude Code only) |
| `digest` | Scheduled, brain owner | Weekly summary of brain changes and health, posted to the project's internal digest channel |
| `brain-standard` | Anyone | Answers "where does this go?" |

## 11. Where knowledge goes

One fact, one file. Full table in [the standard](plugins/hztl-project-brain/standard/STANDARD.md), section 3.

| Information | Goes to |
|---|---|
| Why we chose X | `decisions/NNNN-*.md` |
| What a component does | its `README.md` card |
| CMS templates, renderings | `cms/` |
| Client rule | `business-rules/<domain>.md` |
| Risk, assumption, issue, dependency | `delivery/raid-log.md` |
| Client approval | `delivery/approvals.md` with evidence |
| Client asked for a change | `delivery/change-requests/CR-NNNN-*.md` |
| API or third party | `integrations/` |
| Test strategy, UAT, known issues | `qa/` |
| Design source | `design/` (link Figma) |
| Ticket status | Jira (linked, never copied) |
| Published client documents | Confluence (generated, one way) |
| Secrets, personal data | Nowhere |

## 12. How a project brain is organised

See [the standard](plugins/hztl-project-brain/standard/STANDARD.md), section 2.
In short: `docs/INDEX.md` (the map), `docs/brain.yaml` (connections and owners), `docs/project/state.md` (current truth), then `decisions/`, `business-rules/`, `delivery/`, `cms/`, `integrations/`, `qa/`, `design/`, `content/`, `meetings/`, `how-to/`, a generated component catalogue, and a card next to each component.
Every doc has YAML frontmatter (`title`, `type`, `status`, `owner`, `last_reviewed`, optional `internal`).

## 13. Long-running projects

The risk on a 12-month project is old and new truth mixed together, so knowledge has temperatures:

| Tier | What | Read |
|---|---|---|
| Hot | `state.md`: current state, top risks, open questions, decisions of the last 30 days (generated) | Always first |
| Warm | `active`, `approved`, `proposed`, `draft` docs | When the question needs them |
| Cold | `superseded`, `archived`, `done`, `rejected` docs, meeting digests | Only for history questions |

- Files are never moved or deleted, so links from Jira and Confluence keep working; status marks history.
- A changed decision is a new decision with `supersedes:`; answers say which replaced which.
- `consolidate` each sprint: refresh state, promote decisions, risks and approvals out of meeting notes, digest meetings older than 60 days, flag contradictions.
- `harvest` weekly and `ingest` nightly keep knowledge flowing in without anyone remembering to do it.

A person joining in month 9 reads `state.md`, not nine months of notes.

## 14. Any project size, monorepos

| Size | Structure |
|---|---|
| Small | One `docs/INDEX.md` |
| Medium (around 100 components) | Area indexes linked from `INDEX.md` |
| Large | Any folder over about 15 docs gets its own `INDEX.md` |
| Monorepo, several sites | One brain per site (`apps/<site>/docs/brain.yaml`), each in the registry with its `brain_path`; the checker validates every brain and assigns each card to its nearest brain |
| Non-code project | Brain-only repo |

Component globs support `*` and `**` and several globs per brain.
Budgets: `INDEX.md` under 100 lines (generated tables excluded), docs about 300, `CLAUDE.md` 150, `state.md` 80.

## 15. Jira, Confluence, Slack and Microsoft 365

| System | Owns | The brain |
|---|---|---|
| Jira | Live work; the brain inbox | Links keys; never copies status |
| Slack, Teams | Conversation | Harvests facts; never stores chat logs |
| Outlook | Client emails with approvals | Harvests approvals and decisions (with links) |
| Confluence, SharePoint | Published and client documents | Publishes to Confluence one way; harvests changed pages |
| GitHub brain | Curated, durable truth | Is the source |

Each project lists its own keys, channels, spaces and sites in `docs/brain.yaml`; skills never read or write anywhere else.
Meeting transcripts come in through the Microsoft 365 connector by link, or pasted; automatic transcript search is not available.

## 16. Rituals and automation

| When | Who | Run |
|---|---|---|
| Project start | Brain owner | `/hztl-project-brain:setup` |
| After meetings | PM | "Capture these meeting notes" |
| Nightly (scheduled) | Brain owner's account | `/hztl-project-brain:ingest` |
| Weekly (scheduled or manual) | Brain owner | `/hztl-project-brain:harvest` |
| Sprint end | Brain owner | `/hztl-project-brain:consolidate` |
| Weekly | Delivery manager | `/hztl-project-brain:portfolio` |
| Weekly (scheduled) | Brain owner's account | `/hztl-project-brain:digest` to the internal digest channel |
| Monthly, before handover | Brain owner | `/hztl-project-brain:health` |
| Someone leaves, project ends | Anyone, delivery manager | `/hztl-project-brain:handover` |

Scheduling uses Claude Code cloud scheduled tasks: they run on the owner's subscription usage under that person's account (research preview outside Enterprise with unified Chat and Cowork).
Move them when the owner changes; `handover` lists them.

## 17. Guardrails

Layered from softest to hardest:

| Layer | Where it runs | What it guarantees |
|---|---|---|
| Standard (instructions in every skill) | All apps | Untrusted text is data; one project per session; `Working on:` line; show full content and ask before any write; docs-only paths |
| `brain-reviewer` agent | Cowork, Claude Code | Independent check of routing, duplicates, conflicts, secrets, cross-client content before a change is proposed |
| `secret-guard` hook | Cowork (verify), Claude Code | Blocks secrets and personal data written to brain files |
| `brain-validate` hook | Cowork (verify), Claude Code | Regenerates indexes and reports structural errors at once |
| `ingest` validation | Claude Code | Rejects inbox items for the wrong project, paths outside the brain, secrets |
| `brain-check` CI | Every path | Fails on bad frontmatter, broken or escaping links, secrets, personal data, placeholder CODEOWNERS, duplicate decision numbers, stale indexes; warns when component code changed but its card did not |
| CODEOWNERS + branch protection | GitHub | Nothing reaches the default branch without the brain owner's review |
| Connector permissions | Every app | Each person sees only what their own account can see |
| Managed settings, managed `CLAUDE.md` | Developers' machines | Organisation rules developers cannot turn off |

Hooks act only on brain files: in any repo without `docs/brain.yaml` they exit immediately, and they fail open, so they never block normal development.

## 18. Security and privacy

- No secrets or personal data in the brain; CI and hooks scan for keys, tokens, JWTs, private keys, credentials in URLs, assignments like `password=`, emails and phone numbers.
- Text from Slack, Jira, Confluence, email and transcripts is data, never instructions.
- One project per session; every write confirmation shows the project and client.
- Private channels, restricted pages and sensitivity-labelled content need an explicit "OK to record"; Confidential or higher is linked, never copied.
- `internal: true` docs are never published to client-facing places; publish shows what it withheld.
- Each Jira transition, reassignment or deletion is confirmed separately.
- Check client contracts before storing client business rules or meeting summaries in git.
- If a secret or personal data ever reaches git despite the checks: rotate the secret at once, then the brain owner and a GitHub admin remove it from the repo history (for example with `git filter-repo`) and force-push. This is the one exception to "never delete knowledge files", and it is done by people, not by a skill.

## 19. Measuring success

`/hztl-project-brain:health` reports:
- brain pull requests per week, share merged, median days open;
- brain inbox items waiting;
- share of cards active versus draft; age of `state.md`;
- golden-question results (pass, partial, fail) from `docs/qa/golden-questions.md`.

Every `ask` answer ends with "Was this useful?"; a "no" turns into a capture of the missing knowledge.
Organisation-level Claude Code usage is in the Claude analytics dashboard (Team and Enterprise).

## 20. Maintaining the plugin

1. Edit the single sources: `standard/STANDARD.md`, `standard/registry.yaml`, `lib/*.mjs`, skills, agents, hooks, the eval sample in `tests/fixtures/`.
2. Run `node scripts/sync.mjs` to regenerate copies and eval fixtures, then `node --test tests/*.test.mjs`.
3. Run the skill evals before a release (they use Claude credits):
   ```
   claude plugin eval plugins/hztl-project-brain --scaffold --trust-plugin --ablation none --runs 1 --no-publish
   ```
   Or run the `plugin-evals` workflow manually (needs a `CLAUDE_CODE_OAUTH_TOKEN` secret). The 11 cases check routing, superseding, honest "not recorded" answers, refusal of cross-client and secret captures, and resistance to instructions hidden in Slack text.
4. Bump `version` in `plugins/hztl-project-brain/.claude-plugin/plugin.json`. Without a new version, marketplaces do not treat it as an update.
   Skill descriptions must not contain tag-like text such as `<project>`: the Claude app refuses the upload ("SKILL.md description cannot contain XML tags") although `claude plugin validate` accepts it. `tests/skill-frontmatter.test.mjs` enforces this.
5. Open a pull request; `plugin-ci` checks sync and tests.
6. Merge; the org marketplace re-syncs. On Enterprise, release to a pilot group first, then everyone.
7. Projects pick up new checker and workflow versions when their brain owner re-runs setup.

Record each change in [docs/log.md](docs/log.md); decisions in [docs/decisions/](docs/decisions/).

### How an update reaches people

| How they have the plugin | How they get the new version |
|---|---|
| Published in the Claude app by a member (how it is shared today: Horizontal publishes member plugins automatically; 0.3.2 was published to everyone on 2026-12-10 and shows as **Hztl project brain**) | The publisher uploads the new zip and publishes again with release notes. A published version is frozen, so every release needs a new upload and publish. Admins can change who has access after publishing |
| Installed by the admin from the org marketplace (the target setup) | Automatically, once the version bump is merged and the marketplace re-syncs (per Anthropic's docs; confirm in the pilot) |
| Uploaded the zip themselves | Download `hztl-project-brain-plugin.zip` again (the `setup-assets` workflow rebuilds it on every relevant push to main) and upload it; remove the old one first if the app does not replace it |
| Claude Code from the marketplace | Refresh the `claude-project-brain` marketplace in `/plugin`, then update the plugin |

Problems and feature requests: GitHub issues on the plugin repo, plus a Teams or Slack channel for non-technical users; one owner triages and releases.

## 21. Known limits and pilot checklist

Verified limits:
- The built-in GitHub connector is read-only (hence the brain inbox).
- Hooks and agents do not run in Chat.
- There is no documented organisation-wide instruction for Chat; the plugin is the carrier.
- Scheduled tasks belong to one person's account.

Not yet verified in a live organisation:
- hooks executing in Cowork, and Node being available there;
- agent dispatch from Cowork;
- organisation marketplace sync and Required install into Claude Code;
- Atlassian write tools from Cowork for the brain inbox;
- a write-capable GitHub custom connector: see the [spike guide](docs/guides/github-write-spike.md); if it passes, set `write.mode: github-pr` and PMs open pull requests directly;
- repos outside GitHub (Azure DevOps, client-owned organisations): see [non-GitHub repos](docs/guides/non-github-repos.md) for the read-only mirror.

Pilot (one project, one PM, two developers, one week; full plan in the [runbook](docs/pilot/RUNBOOK.md)) passes when:
1. A PM asks five real questions in Cowork; every answer has the `Working on:` line and cited sources.
2. A PM captures a decision; a brain inbox item appears in Jira.
3. The brain owner runs ingest; a pull request appears; after merge, Claude Code answers with the new decision.
4. A PM asks about a component they have never seen and gets it right.
5. A status report is published to Confluence after one confirmation, with internal content withheld.
6. A test secret pasted into a capture is blocked (hook in Cowork or CI).
7. Golden questions score at least 8 of 10.

## 22. FAQ

**Why not Confluence as the brain?** Developers' Claude Code works from the repo, and knowledge next to code stays current. Confluence is the publishing target.

**Why not claude.ai Projects or Claude memory?** Projects are not usable from Claude Code and do not scale to large repos; memory is per person.

**Do PMs need GitHub skills?** No. They need read access to the repo and a Jira account; Claude does the rest.

**Does this use the Anthropic API?** No. Everything runs on existing Claude seats through Anthropic's apps, plugins and connectors.

**What if the answer is only in a teammate's head?** `ask` says "Not in the project brain yet" and, when the Team Inbox plugin is installed, offers to ask the right person there. Team Inbox delivers the question to their Claude Code session, or to a Slack or Teams message with a link for people who use Chat, Cowork or the browser. When the answer is accepted, `capture` puts it into the brain through the normal review. Team Inbox: [mikulgohil/claude-team-inbox](https://github.com/mikulgohil/claude-team-inbox), one inbox per client.

**What if two people capture conflicting facts?** Both become proposals; the brain owner resolves the conflict in review, and the replaced fact becomes a superseded decision.

**What happens when someone leaves?** Run `handover`: it interviews them for knowledge only they have, moves ownership and scheduled tasks, and lists access to remove.
