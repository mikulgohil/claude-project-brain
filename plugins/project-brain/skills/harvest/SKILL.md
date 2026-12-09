---
name: harvest
description: >
  This skill should be used weekly, or when the user says "harvest knowledge", "what did
  we miss this week", "scan Slack and Jira for decisions", "catch the brain up", or
  "pull new knowledge from Confluence". It scans the project's Slack channels, recently
  resolved Jira issues and changed Confluence pages since the last harvest and proposes
  brain updates in one pull request.
metadata:
  version: "0.1.0"
---

# Harvest knowledge from Slack, Jira and Confluence

Load the `project-brain:brain-standard` skill first.

## Steps

1. Locate the brain. Read `brain.yaml` for channels, Jira key and Confluence space. Read `harvest.last_run` in `brain.yaml` (default: 7 days ago).
2. Collect candidates since `last_run`:
   - Slack: messages in the listed channels containing decisions or facts ("we agreed", "client confirmed", "going with", "approved", "from now on", "don't", "rule", "deadline").
   - Jira: issues in the project resolved since `last_run`, plus comments with decisions.
   - Confluence: pages in the space created or updated since `last_run`.
3. Filter hard. Keep only durable knowledge (decisions, rules, component behaviour, environment facts, scope changes). Drop chatter, status updates and anything Jira already tracks as live state.
4. Deduplicate against the brain: skip facts already recorded; if a fact changes an existing decision, treat it as a supersede (standard section 5).
5. Present the candidate list to the user: fact, source link, proposed destination. Let them drop items.
6. For the kept items, apply the `project-brain:capture` steps 5 to 7 in a single PR titled `docs(brain): harvest <from> to <to>`. Update `harvest.last_run` in `brain.yaml` in the same PR.

## Rules

- Never copy chat logs. Capture the fact and link the source message.
- Private channels and restricted pages are only reachable if the running user has access; do not ask others for access through the brain.
- Mark anything ambiguous as an open question in `state.md`, not as a decision.
