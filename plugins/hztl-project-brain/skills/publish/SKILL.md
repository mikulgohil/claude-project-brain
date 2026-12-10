---
name: publish
description: >
  This skill should be used when the user wants to put project brain content into
  Confluence, Slack or Teams: "publish a status report", "create the handover page", "post
  release notes to Confluence", "update the client status page", "share the weekly summary
  in Slack", "make a Confluence page from the brain". The brain stays the source; the
  published page is a generated copy.
metadata:
  version: "0.3.0"
---

# Publish from the brain

Before anything else, read `${CLAUDE_SKILL_DIR}/references/standard.md` and `${CLAUDE_SKILL_DIR}/references/registry.yaml` (the `references/` folder next to this SKILL.md) and follow them, especially section 7.2.

## Steps

1. Bind to the project. Read `brain.yaml` for `confluence.space_key`, `confluence.publish_parent_page`, `slack.channels`, `m365.teams_channels`. Targets come only from there or from the user's own words (section 0).
2. Pick the output and its sources:
   | Output | Built from |
   |---|---|
   | Status report | `state.md`, `delivery/raid-log.md`, live Jira for the period |
   | Handover page | `overview.md`, `stakeholders.md`, `environments.md`, active decisions, `glossary.md`, `delivery/approvals.md` |
   | Release notes | Jira issues in the release + decisions dated in the release window |
   | Component catalogue for authors | cards (plain-language sections) + `content/author-guide.md` |
   | Weekly summary | `state.md` changes and decisions merged in the last 7 days |
3. Audience filter. For anything client-facing, exclude every doc with `internal: true`, plus effort, cost, internal names and internal risks. Build a "withheld" list of what was left out.
4. Footer: "Generated from the project brain (<repo>, <date>). Edit the brain, not this page."
5. Show `Working on: <project> (<client>)`, the exact title, target (space and parent page, or channel), the full content, and the withheld list. Wait for an explicit yes.
6. On yes: update the existing page with the same title under the parent (no duplicates), or post the message. Reply with the link.

## Rules

- One-way only. If someone edited a published page, offer `/hztl-project-brain:capture` on that page.
- Never publish to a client-facing space or channel without explicit confirmation in this conversation.
