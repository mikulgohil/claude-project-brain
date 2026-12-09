---
name: consolidate
description: >
  This skill should be used at the end of a sprint or month, or when the user says
  "consolidate the brain", "tidy up the project brain", "update the project state",
  "sprint wrap-up for the brain", or a long-running project's brain feels cluttered or
  contradictory. It rewrites state.md, promotes decisions out of meeting notes,
  archives old material and flags contradictions, all in one pull request.
metadata:
  version: "0.1.0"
---

# Consolidate a long-running brain

Load the `project-brain:brain-standard` skill first, especially section 5 (lifecycle).
Best run by the brain owner in Claude Code (local clone), because it reads many files.

## Steps

1. Locate the brain. Read `brain.yaml`, `INDEX.md`, `state.md`, then everything changed since the `last_reviewed` date of `state.md` (use git log when local, otherwise list recent commits via the GitHub connector).
2. Promote: scan meeting summaries since the last consolidation. Any decision that only exists inside a meeting note becomes a decision file; link it from the meeting note.
3. Supersede: find decisions or rules that contradict a newer one. Mark the older `superseded`, set `superseded_by`, link both ways.
4. Archive (cold tier):
   - Move `superseded` and `archived` docs to `docs/archive/YYYY-QN/` (keep file names).
   - Roll meeting summaries older than 60 days into `docs/meetings/YYYY/YYYY-MM-digest.md` (decisions and outcomes only), then move the originals to `docs/archive/YYYY-QN/meetings/`.
   - Fix links that pointed at moved files.
5. Rewrite `docs/project/state.md` from scratch (under 80 lines):
   - Where we are (phase, release, date)
   - In progress (link Jira epics or keys; pull live status from Jira via `brain.yaml`)
   - Blocked / risks
   - Open questions (with owner)
   - Decisions in the last 30 days (links)
   - Next milestones
   Set `last_reviewed` to today.
6. Check budgets (standard section 6). If an index is over 100 lines or a folder holds more than about 15 docs, split it with a sub-index.
7. Report contradictions you could not resolve (they need a human) at the top of the PR body.
8. Open one PR: branch `brain/YYYY-MM-DD-consolidate`, title `docs(brain): consolidate <period>`.

## Output

PR link, then a summary: promoted N, superseded N, archived N, contradictions needing a decision (listed).
