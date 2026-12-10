---
name: digest
description: >
  This skill should be used to post or preview a project's weekly brain digest: "weekly
  digest", "post the brain digest", "send the project health summary to Slack", "what changed
  in the brain this week", or when a scheduled task runs "/hztl-project-brain:digest (project)".
  It summarises the week's knowledge changes and health in a few lines and posts them to the
  project's internal digest channel.
metadata:
  version: "0.3.0"
---

# Weekly brain digest

Before anything else, read `${CLAUDE_SKILL_DIR}/references/standard.md` and `${CLAUDE_SKILL_DIR}/references/registry.yaml` (the `references/` folder next to this SKILL.md) and follow them, especially section 7.2 (the digest is the one standing approval).

## Steps

1. Bind to the project. Read `brain.yaml`: `slack.digest_channel`, `slack.internal_channels`, `jira.project_key`.
2. Build the digest from the last 7 days (git history of `docs/` and cards, Jira label `brain-inbox`):
   ```
   Project brain weekly: <project> (<client>)  <RAG>
   Merged: N changes (decisions N, approvals N, risks N, cards N)
   Waiting: N brain pull requests (oldest N days), N inbox items
   state.md: N days old    Cards: N active, N draft
   Needs attention: <at most 3 items: stale state, contradictions, risks without owner, old PRs>
   ```
   RAG uses the portfolio rules: red if `state.md` is older than 21 days or a high risk has no mitigation; amber if it is 14 to 21 days old or a PR has waited more than 3 days; green otherwise.
3. Decide where it goes:
   - A person asked: show the digest and the target channel, post after an explicit yes.
   - No person present (scheduled run): post only if `digest_channel` is set AND listed in `slack.internal_channels`. Otherwise do not post; print the digest and the reason.
   - Never post to a channel in `slack.client_channels`, and never include text marked `internal` anywhere else.
4. Post as one message. Reply with the message link, or the reason it was not posted.

## Schedule it (brain owner, optional)

In Claude Code, `/schedule` a weekly cloud task with the prompt "Run /hztl-project-brain:digest for <project>". It runs under the owner's account and subscription; move it at handover.
