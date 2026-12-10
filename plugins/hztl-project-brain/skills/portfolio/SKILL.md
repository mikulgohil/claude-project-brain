---
name: portfolio
description: >
  This skill should be used by a delivery manager, account lead or head of delivery who
  wants a view across several projects: "portfolio status", "how are all my projects
  doing", "cross-project view", "which projects are red", "show me every project's top
  risk", "weekly delivery review". It reads each registered project's brain and returns a
  RAG table, without mixing project details together.
metadata:
  version: "0.3.0"
---

# Portfolio view across projects

Before anything else, read `${CLAUDE_SKILL_DIR}/references/standard.md` and `${CLAUDE_SKILL_DIR}/references/registry.yaml` (the `references/` folder next to this SKILL.md) and follow them.

## Steps

1. Take the project list from the registry (optionally filtered by the user: client, delivery manager, phase). Skip `phase: closed` unless asked.
2. For each project, separately, read only: `brain.yaml`, `project/state.md`, `delivery/raid-log.md`, `delivery/approvals.md` (pending items), and count open brain pull requests and brain inbox items if reachable.
3. Rate each project:
   - Red: a high risk with no mitigation, a missed milestone, or `state.md` older than 21 days.
   - Amber: a milestone within 14 days with open blockers, approvals pending over 7 days, or `state.md` 14 to 21 days old.
   - Green: otherwise.
   Show the reason for every Red and Amber.
4. Output one table: `| Project (client) | RAG | Phase | Next milestone | Top risk | state.md age | Pending approvals | Open brain PRs / inbox |`, then one line per Red project with a suggested action.
5. Keep projects separate: never combine facts from two clients in one sentence, and never copy one project's details into another's brain.
6. If the user lacks access to a project's repo or Jira, show "no access" for that row; do not ask others for access.
7. Offer to publish the table to an internal Confluence page (`/hztl-project-brain:publish` rules; internal only).
