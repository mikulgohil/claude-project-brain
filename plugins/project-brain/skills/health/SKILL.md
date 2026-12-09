---
name: health
description: >
  This skill should be used by a brain owner or lead when they ask "how healthy is the
  project brain", "brain health check", "what docs are stale", "which components have no
  card", "find contradictions in the brain", or before a handover or audit. It reports
  stale, missing, oversized and contradicting knowledge with a fix list.
metadata:
  version: "0.1.0"
---

# Brain health check

Load the `project-brain:brain-standard` skill first.

## Steps

1. Locate the brain. If a local clone exists, run `node scripts/brain-check.mjs --report` and use its output as the structural baseline (frontmatter, links, budgets, staleness, missing cards). Otherwise perform the same checks by reading files through the GitHub connector.
2. Add the checks a script cannot do:
   - Contradictions: active decisions or rules that disagree with each other.
   - Drift: component cards whose content no longer matches the code (spot-check the 10 most recently changed components).
   - State freshness: `state.md` older than one sprint (14 days) is a red flag.
   - Orphans: decisions not linked from anywhere; meeting notes with decisions never promoted.
   - Drafts: count of `status: draft` docs and how long they have been draft.
3. Report as a short table, worst first:
   | Severity | Finding | File | Fix |
   Red: blocks trust (contradiction, state.md stale, broken index). Amber: stale or drift. Green summary line: totals.
4. Offer to fix: amber and red items through `project-brain:consolidate` or `project-brain:capture`. Never fix without confirmation.
