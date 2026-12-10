---
name: handover
description: >
  This skill should be used when a project, a role or a person changes hands: "prepare the
  client handover", "handover pack", "project closure", "I'm leaving the project", "offboard
  me", "knowledge transfer", "what only I know", "close the project brain". It checks the
  brain is complete, captures what only the leaving person knows, and produces the handover.
metadata:
  version: "0.3.0"
---

# Handover and offboarding

Before anything else, read `${CLAUDE_SKILL_DIR}/references/standard.md` and `${CLAUDE_SKILL_DIR}/references/registry.yaml` (the `references/` folder next to this SKILL.md) and follow them.

## A. Person leaving the project

1. Bind to the project. Ask the person's role and leaving date.
2. Interview, one topic at a time: undocumented decisions, client preferences and sensitivities, workarounds, recurring problems, contacts by role, things in their head or personal notes only.
3. Capture the answers with `/hztl-project-brain:capture` (one change).
4. List what to hand over: brain owner or backup role in `brain.yaml` and CODEOWNERS, scheduled tasks they own (they run under their account and stop when they leave), open brain PRs and inbox items, RAID entries they own.
5. Output an access-removal checklist for the delivery manager (repo, Jira, Confluence space, Slack and Teams channels). Do not change access yourself.

## B. Project handover or closure

1. Run the `/hztl-project-brain:health` checks. Blockers: drafts, stale docs, contradictions, unpromoted meeting decisions, open RAID entries without owner.
2. Fix or list each blocker; nothing is handed over with Red findings unless the delivery manager accepts them in writing.
3. Write `docs/project/handover.md` (`type: guide`): purpose, current state, environments, open risks, pending approvals and change requests, key decisions, support contacts by role, where everything lives.
4. Offer `/hztl-project-brain:publish` for a client-facing handover page (non-`internal` content only).
5. For closure: set `phase: closed` in `brain.yaml`, final `state.md`, and suggest updating the registry entry's `phase`.
