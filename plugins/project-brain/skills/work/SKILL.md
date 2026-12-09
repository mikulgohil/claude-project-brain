---
name: work
description: >
  This skill should be used when the user wants to act on Jira for a project with a
  project brain, in plain language: "create a ticket for this", "raise a bug", "turn
  this decision into tasks", "comment on ACME-142", "move ACME-142 to done", "what's in
  the current sprint", "assign this to Priya". It uses the project's Jira key from the
  brain and links tickets to brain docs.
metadata:
  version: "0.1.0"
---

# Work with Jira from the chat

Load the `project-brain:brain-standard` skill first, especially section 7 (safe writes).

## Steps

1. Locate the brain and read `brain.yaml` for `jira.project_key` and `jira.board_id`.
2. Reads (sprint contents, ticket details, JQL searches) need no confirmation. Always scope to the project key.
3. Writes (create, comment, transition, assign, edit):
   - Draft the full change: project, issue type, summary, description, labels, links.
   - When the ticket comes from brain knowledge, include links to the brain docs (GitHub URLs) in the description.
   - Show the draft and wait for an explicit "yes". For several tickets, show them all as one list and accept one confirmation for the batch.
4. After creating tickets from a decision or meeting, offer to add the Jira keys to that brain doc's `jira:` frontmatter through `project-brain:capture`.
5. Reply with the ticket keys and links.

## Rules

- Never transition, delete or reassign tickets without confirmation.
- Never copy ticket status into brain docs; link the key instead.
