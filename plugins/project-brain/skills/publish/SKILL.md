---
name: publish
description: >
  This skill should be used when the user wants to put project brain content into
  Confluence or Slack: "publish a status report", "create the handover page", "post
  release notes to Confluence", "update the client status page", "share the weekly
  summary in Slack", "make a Confluence page from the brain". The brain stays the
  source; the published page is a generated copy.
metadata:
  version: "0.1.0"
---

# Publish from the brain to Confluence or Slack

Load the `project-brain:brain-standard` skill first, especially section 7 (safe writes).

## Steps

1. Locate the brain. Read `brain.yaml` for `confluence.space_key`, `confluence.publish_parent_page` and Slack channels.
2. Identify the output type and its sources:
   | Output | Built from |
   |---|---|
   | Status report | `state.md` + live Jira for the period |
   | Handover / onboarding page | `overview.md`, `stakeholders.md`, `environments.md`, active decisions, `glossary.md` |
   | Release notes | Jira issues in the release + decisions dated in the release window |
   | Component catalogue for authors | component cards (plain-language sections only) |
   | Weekly Slack summary | `state.md` changes in the last 7 days + decisions merged |
3. Write the content for the audience. Client-facing output must exclude internal-only notes, effort talk, and anything in docs marked `internal: true`.
4. Add a footer: "Generated from the project brain (<repo>, <commit or date>). Edit the brain, not this page."
5. Show the exact title, target (Confluence space and parent page, or Slack channel) and full content. Wait for an explicit "yes".
6. On yes: create or update the Confluence page (update the existing page with the same title under the parent instead of creating duplicates), or post the Slack message.
7. Reply with the link.

## Rules

- One-way only: never copy Confluence edits back into the brain silently. If someone edited a published page, offer `project-brain:capture` on that page.
- Never publish to a client-facing space or channel without explicit confirmation in this conversation.
