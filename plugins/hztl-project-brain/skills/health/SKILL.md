---
name: health
description: >
  This skill should be used by a brain owner or delivery manager when they ask "how healthy
  is the project brain", "brain health check", "what docs are stale", "which components
  have no card", "find contradictions in the brain", "brain metrics", "run the golden
  questions", or before a handover or audit. It reports stale, missing, oversized and
  contradicting knowledge, adoption metrics and answer quality, with a fix list.
metadata:
  version: "0.3.0"
---

# Brain health check

Before anything else, read `${CLAUDE_SKILL_DIR}/references/standard.md` and `${CLAUDE_SKILL_DIR}/references/registry.yaml` (the `references/` folder next to this SKILL.md) and follow them.

## Steps

1. Bind to the project. With a local clone run `node scripts/brain-check.mjs --report` for the structural baseline; otherwise do the same checks by reading files.
2. Judgement checks:
   - Contradictions between active decisions and rules.
   - Drift: spot-check the 10 most recently changed components against their cards.
   - `state.md` older than 14 days.
   - Orphans: decisions linked from nowhere; meeting notes with unpromoted decisions, risks or approvals.
   - Drafts: count of `status: draft` and how long they have been draft.
   - RAID entries with no owner or no update in 30 days.
3. Metrics (from git history and Jira):
   - brain pull requests per week, share merged, median days open (flag any open over 3 days);
   - brain inbox items waiting (Jira label `brain-inbox`);
   - share of cards `active` versus `draft`; median age of `state.md`.
4. Answer quality: if `docs/qa/golden-questions.md` exists, answer each question with `/hztl-project-brain:ask` rules and compare with the expected answer and source; report pass, partial, fail.
5. Report, worst first: `| Severity | Finding | File | Fix |`. Red: contradiction, stale `state.md`, broken index, failing golden questions. Amber: stale or drifting docs, old PRs. Then the metrics table.
6. For audits or handovers, offer to save the report as `docs/qa/health-YYYY-MM-DD.md` through `/hztl-project-brain:capture`.
7. Offer fixes via `/hztl-project-brain:consolidate` or `/hztl-project-brain:capture`. Never fix without confirmation.
