---
name: ask
description: >
  This skill should be used when anyone asks a question about a project that has a
  project brain: "what does the Hero component do", "why did we decide X", "what is
  blocking the release", "who approves content changes", "what is the status of the
  project", "work on <project>", or any question about a project's scope, rules,
  components, decisions, environments or progress. It answers from the brain first,
  then live Jira, Slack and Confluence, and cites every source.
metadata:
  version: "0.1.0"
---

# Ask the project brain

Load the `project-brain:brain-standard` skill first and follow it.

## Steps

1. Locate the brain and read `docs/brain.yaml`, `docs/INDEX.md` and `docs/project/state.md` (standard section 1). If the user only said "work on <project>", stop after this step and reply with a three-line summary of `state.md` plus "What would you like to know?".
2. Classify the question, then read only what it needs:
   | Question about | Read |
   |---|---|
   | Current status, what is next, blockers | `state.md`, then Jira (live) |
   | A component | its component card (find it via `docs/components/INDEX.md`), then its code only if the card is missing or the user is a developer |
   | Why something is the way it is | `docs/decisions/README.md`, then the matching decision |
   | A rule or constraint | `docs/business-rules/` |
   | Environments, releases, how to | `docs/project/environments.md`, `docs/how-to/` |
   | History, what changed | `docs/archive/`, superseded decisions |
   | Recent discussion | Slack channels from `brain.yaml` (last 14 days unless asked otherwise) |
   | Client-facing documents, sign-offs | Confluence space from `brain.yaml` |
3. For live systems use the keys in `brain.yaml`:
   - Jira: JQL scoped to `project = <jira.project_key>`.
   - Slack: search only in the listed channels.
   - Confluence: search only in `confluence.space_key`.
   If a connector is not connected, say which one and continue with what is available.
4. Resolve conflicts with the lifecycle rule: the `active` doc with the newest date wins. Mention the superseded one if it matters ("Decision 0019 (Sep 2026) replaced 0007").
5. Answer in plain language first, then list sources:
   ```
   <answer>

   Sources: docs/decisions/0019-hero-autoplay-off.md, ACME-142 (Jira), #acme-dev 2026-12-04 (Slack)
   ```
6. If the brain lacks the answer but Slack, Jira or Confluence had it, end with: "This is not in the project brain yet. Want me to capture it?" and run `project-brain:capture` on a yes.
7. If nothing has the answer, say "Not in the project brain yet" and suggest who would know, using `docs/project/stakeholders.md`.

## Do not

- Read the whole repo or every component card. Follow the indexes.
- Present Jira status as if it came from the brain, or brain content as live status.
- Guess. An honest "not recorded" beats a plausible answer.
