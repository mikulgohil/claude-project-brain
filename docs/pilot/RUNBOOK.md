# Pilot runbook: one project, one week

Goal: prove the Project Brain works for real people on a real project, and settle the items the documentation alone cannot.

## People

| Role | Who (fill in) | Time needed |
|---|---|---|
| Sponsor | | 30 min at start and end |
| Org admin | | 1 hour on day 0 |
| Brain owner (tech lead) | | 1 hour day 1, 20 min a day after |
| PM | | Normal work, using Claude |
| Two developers | | Normal work |

## Day 0: admin (before the week)

- [ ] Enable Cowork and Skills for the pilot group
- [ ] Sync the plugin repo as an org marketplace, set `hztl-project-brain` to Required for the pilot group only
- [ ] Enable GitHub, Atlassian and Slack connectors
- [ ] Approve the Claude apps in the GitHub organisation
- [ ] Add the pilot project to `standard/registry.yaml`, sync, bump the version, merge

## Day 1: brain owner

- [ ] Run `/hztl-project-brain:setup` in the pilot repo; review and merge its pull request
- [ ] Turn on branch protection items the setup report marks as fail
- [ ] Fill `docs/qa/golden-questions.md` with 10 real questions
- [ ] Give the PM read access to the repo
- [ ] Optional: schedule `/hztl-project-brain:ingest` nightly and `/hztl-project-brain:digest` weekly

## Days 2 to 5: daily use

The PM uses Claude Cowork for project questions and captures; developers work normally.
Each evening the brain owner runs `ingest` (or checks the scheduled run) and reviews brain pull requests.

## The seven checks

| # | Check | How | Result | Notes |
|---|---|---|---|---|
| 1 | Answers are cited | PM asks five real questions in Cowork | | |
| 2 | Capture reaches the inbox | PM captures a decision; a Jira item with label brain-inbox appears | | |
| 3 | Inbox reaches the repo | Brain owner runs ingest; after merge, Claude Code answers with the new fact | | |
| 4 | Components explained | PM asks about a component they have never seen | | |
| 5 | Publishing is safe | Status report to Confluence after one yes, internal items withheld | | |
| 6 | Secrets are blocked | Paste a fake key into a capture; it is refused or blocked | | |
| 7 | Answer quality | `/hztl-project-brain:health` golden questions score 8 of 10 or better | | |

## Also record (the unverified items)

| Item | Observed |
|---|---|
| Hooks run in Cowork (secret-guard message appears) | |
| brain-reviewer agent dispatches from Cowork | |
| Required plugin appears in Claude Code for developers | |
| Jira writes work from Cowork | |
| Time the brain owner spent per day | |
| Anything confusing for the PM (exact words) | |

## Exit

- 7 of 7 checks pass: roll out project by project.
- 5 or 6 pass: fix the failures, repeat those checks for two days.
- Fewer: stop, review this sheet with the sponsor before going further.

Record the filled-in sheet as `docs/pilot/results-YYYY-MM-DD.md`.
