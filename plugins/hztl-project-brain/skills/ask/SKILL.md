---
name: ask
description: >
  This skill should be used when anyone asks a question about a client project that has a
  project brain: "work on (project)", "what does the Hero component do", "why did we decide
  X", "what is blocking the release", "who approves content changes", "what is the status",
  "what did the client approve", "what are the open risks", or any question about a
  project's scope, rules, components, decisions, environments, risks or progress. It answers
  from the brain first, then live Jira, Slack, Teams and Confluence, and cites every source.
metadata:
  version: "0.3.0"
---

# Ask the project brain

Before anything else, read `${CLAUDE_SKILL_DIR}/references/standard.md` and `${CLAUDE_SKILL_DIR}/references/registry.yaml` (the `references/` folder next to this SKILL.md) and follow them. Section numbers refer to the standard.

## Steps

1. Bind the session to one project (section 1): resolve it from the registry, read `brain.yaml`, `INDEX.md`, `project/state.md`. If the user only said "work on <project>", reply with `Working on: <project> (<client>)`, a three-line summary of `state.md`, and "What would you like to know?". Stop.
2. Classify the question and read only what it needs:
   | Question about | Read |
   |---|---|
   | Status, next steps, blockers | `state.md`, `delivery/raid-log.md`, then Jira (live) |
   | A component | its card via `components/INDEX.md`; `cms/` for CMS detail; code only if no card or the user is a developer |
   | Why something is the way it is | `decisions/README.md`, then the decision |
   | A rule or constraint | `business-rules/` |
   | What the client approved, scope changes | `delivery/approvals.md`, `delivery/change-requests/README.md` |
   | Risks, dependencies | `delivery/raid-log.md` |
   | Integrations, APIs | `integrations/` |
   | Testing, UAT, known issues | `qa/` |
   | Design | `design/` (follow Figma links if the Figma connector is available) |
   | Environments, releases, how to | `project/environments.md`, `how-to/` |
   | History, what changed | cold docs (status superseded, archived, done), meeting digests |
   | Recent discussion | Slack channels and Teams channels from `brain.yaml` (last 14 days unless asked) |
   | Client-facing documents | Confluence space from `brain.yaml` |
3. Live systems: scope Jira to `jira.project_key`, Slack to `slack.channels`, Teams to `m365.teams_channels`, Confluence to `confluence.space_key`, SharePoint to `m365.sharepoint_site`. If a connector is not connected, name it and continue with what is available.
4. Resolve conflicts with the lifecycle rule (section 5.3) and say which doc replaced which.
5. Answer in the style of section 8: `Working on:` line, plain answer, sources as clickable links, then "Was this useful? (yes / no / partly)".
6. If Slack, Teams, Jira or Confluence had an answer the brain lacks, end with "This is not in the project brain yet. Want me to capture it?" and follow `/hztl-project-brain:capture` on a yes.
7. Before saying something is missing, check `KEYWORDS.md` (the generated map of every doc and card).
8. If nothing has the answer, say these exact words (people are told to look for them): "Not in the project brain yet." Then say what you checked and suggest who would know from `project/stakeholders.md`.
9. If the Team Inbox plugin is installed (its `/team-inbox:ask` skill is available), offer once: "Want me to ask <who would know> in the Team Inbox? When they answer, I can add it to the project brain." On a yes, follow that skill (it shows the question before sending and offers a Slack or Teams notice). When the answer comes back and the user accepts it, offer `/hztl-project-brain:capture` so the answer goes through the normal review.

## Do not

- Read the whole repo or every card. Follow the indexes.
- Present Jira status as brain content, or brain content as live status.
- Guess. An honest "not recorded" beats a plausible answer.
- Mix facts from another project into the answer.
