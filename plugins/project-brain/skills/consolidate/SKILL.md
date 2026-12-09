---
name: consolidate
description: >
  This skill should be used at the end of a sprint or month, or when the user says
  "consolidate the brain", "tidy up the project brain", "update the project state",
  "sprint wrap-up for the brain", or a long-running project's brain feels cluttered or
  contradictory. It refreshes state.md, promotes decisions, risks and approvals out of
  meeting notes, digests old meetings, marks superseded material, and flags contradictions,
  all in one pull request.
metadata:
  version: "0.3.0"
---

# Consolidate a long-running brain

Before anything else, read `${CLAUDE_SKILL_DIR}/references/standard.md` and `${CLAUDE_SKILL_DIR}/references/registry.yaml` (the `references/` folder next to this SKILL.md) and follow them, especially section 5.
Run by the brain owner in Claude Code (local clone); it reads many files. Can run as a scheduled task.

## Steps

1. Bind to the project. Read `brain.yaml`, `INDEX.md`, `state.md`, then everything changed since `state.md`'s `last_reviewed` (git log).
2. Promote out of meeting notes since the last run: decisions to `decisions/`, risks and dependencies to `delivery/raid-log.md`, approvals to `delivery/approvals.md`, scope requests to `delivery/change-requests/`. Link back from the meeting note.
3. Supersede: older decisions or rules contradicted by newer ones get `status: superseded` and `superseded_by`; link both ways. Never move or delete files.
4. Digest: meeting summaries older than 60 days go into `meetings/YYYY/YYYY-MM-digest.md` (`type: meeting`, `kind: digest`: decisions, outcomes, links), and the originals get `status: archived`.
5. Refresh `project/state.md` (under 80 lines). Rewrite only the PM-owned sections ("Where we are", "In progress", "Blocked / risks", "Open questions", "Next milestones"); pull live status from Jira; leave generated blocks alone. Set `last_reviewed` to today.
6. RAID hygiene: close RAID entries whose Jira issues are done; flag risks with no owner or no update in 30 days.
7. Budgets: split any index over 100 lines or folder over about 15 docs with a sub-index.
8. If the `brain-reviewer` agent is available, dispatch it on the diff.
9. Run `node scripts/brain-check.mjs --write`, fix errors, open one PR `docs(brain): consolidate <period>`. Unresolved contradictions go at the top of the PR body: they need a human decision.

## Output

PR link, then: promoted N, superseded N, digested N, RAID closed N, contradictions needing a decision (listed).
