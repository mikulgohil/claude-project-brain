# What Claude itself can do for Project Brain and Team Inbox

Date: 2026-12-11.
Question: Mikul wants to use as much of Claude's own ecosystem as possible, because it keeps improving, and keep custom code only where Claude has no answer yet.
Method: official pages read directly (anthropic.com, support.claude.com, code.claude.com, claude.com/docs), plus Perplexity for discovery.
Every claim below names its page; "not documented" means the page was read and is silent, not that the feature is known to be missing.

## Verdict

| Piece we built | Claude-native option today | Use it? |
|---|---|---|
| Shipping the plugin to everyone | Org plugins: members publish, owners set "installed by default" or "required" in Chat and Cowork; admins force-install for Claude Code with managed settings | **Already native.** Keep |
| Shared project knowledge (the brain) | Classic Projects: shareable (view or edit), Chat and Cowork, not the Claude Code CLI. New Projects (beta): files, repositories and memory across chat, Cowork and Claude Code cloud threads, but **cannot be shared** | **Keep the GitHub repo.** It is the only store every app reads. Move when new Projects can be shared |
| Rules every Claude follows | Repo `CLAUDE.md` (read by Claude Code and cloud threads); org-wide managed `CLAUDE.md` pushed by MDM | Keep repo files; managed `CLAUDE.md` only for company-wide rules |
| Nightly ingest | Cloud scheduled tasks (routines): run on a schedule, can open pull requests and post to Slack through a connector; research preview; run as one person | **Already native.** Consider Claude Tag routines for team ownership |
| PMs asking the brain from Slack | **Claude Tag** (beta, Team and Enterprise): `@Claude` in configured Slack channels, repo access through the Claude GitHub App, per-channel memory, admin spend limits and audit log | **Pilot it.** Could replace the plugin for Slack users |
| Asking a specific teammate (Team Inbox) | Nothing native routes a question to a person. Claude Docs comments can @mention people (notification not stated); artifact comments; Claude Tag replies in threads but asking a named person is not documented; cross-session messaging reaches only your own sessions | **No native replacement.** Keep Team Inbox, or use plain Slack threads in a Claude Tag channel |

## Details and sources

### Projects
- Classic projects: Team and Enterprise sharing with Can view and Can edit; "Projects on the new version (beta) can't be shared with other members." https://support.claude.com/en/articles/9517075-what-are-projects
- New version: "rolling out in beta on Pro, Max, and Ultra plans in chat, Cowork, and Claude Code"; on Team and Enterprise, owners control whether it is on; cloud threads "start with its files, repositories, and memory." Same page.
- Claude Code: Projects are a claude.ai/code cloud feature; project memory is separate from the repo's `CLAUDE.md`; the CLI reading Projects knowledge is not documented. https://code.claude.com/docs/en/claude-projects.md
- Chats in a shared project stay private unless shared as a snapshot link. https://support.claude.com/en/articles/9519189-manage-project-visibility-and-sharing

### Claude Tag (Claude in Slack, replaces the old app)
- "available today in beta for Claude Enterprise and Team customers"; admins choose tools, data "and even codebases" per channel; memories "stay scoped to the channels defined by the administrators"; spend limits and a log of "who requested each task". https://www.anthropic.com/news/introducing-claude-tag (2026-06-23)
- Setup by an Owner at claude.ai/admin-settings/claude-tag, then `@Claude connect` in a channel; repos through the Claude GitHub App; service accounts per channel; members' own connectors after they approve. https://claude.com/docs/claude-tag/admins/setup-overview.md and https://claude.com/docs/claude-tag/concepts/how-it-works.md
- Not documented: opening pull requests, asking or notifying a named person on request, loading org plugins or skills, handing a question over from a Claude Code session.

### Org plugins and hooks
- Owners make plugins "installed by default" or "required" in Chat and Cowork; Chat skips agents and hooks; Cowork runs hooks only in desktop sessions on the user's computer. https://claude.com/docs/plugins/overview
- Claude Code force-install with managed `extraKnownMarketplaces` and `enabledPlugins`. https://code.claude.com/docs/en/plugins/org.md
- Cloud threads do not run a repo's `.claude/settings.json` hooks.

### Person to person
- Claude Docs: comments, "@ mentions someone", real-time co-editing, every change attributed; whether a mention notifies the person is not stated. https://support.claude.com/en/articles/16923645-get-started-with-claude-docs
- Artifacts: viewer, commenter, editor; outside invitees "can't mention people, and they don't get email notifications about comments". https://support.claude.com/en/articles/9547008-share-artifacts
- Cross-session messaging reaches only the same user's sessions. https://code.claude.com/docs/en/cross-session-messaging.md

## Update 2026-12-11: Claude Tag is not available at Horizontal

A capability check in a private test channel got: "This workspace isn't set up for Claude Tag yet. Ask a Slack workspace admin to run `@Claude connect` to set it up."
The workspace admins will not allow it.
So the Slack rows above fall back to what we built: Project Brain through the org plugin in Chat, Cowork and Claude Code, and Team Inbox with its Slack notice sent through each person's own Slack connector.
The brain's plugin-free `CLAUDE.md` rules stay, because any Claude without the plugin (cloud sessions, a future Claude Tag) benefits from them.

## What to test before deciding (one project, one week)

1. An Owner enables Claude Tag beta and connects one project channel with that project's repo.
2. In the channel, a PM asks three questions the brain answers. Does `@Claude` follow `CLAUDE.md` and the brain's indexes and cite files?
3. Ask `@Claude` to capture a decision. Can it open a pull request, or only reply?
4. A developer asks a designer in a thread with `@Claude` present. Is a thread enough, or do people miss questions without Team Inbox's tracking (who owes what, overdue)?

Results decide whether Team Inbox stays for everyone, only for developers, or retires.
