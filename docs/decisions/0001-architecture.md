# 0001. GitHub-backed project brain, org plugin for behaviour

Date: 2026-12-09
Status: accepted (pilot)

## Context

Team members use different Claude apps (Code, Desktop, web) and different connectors, so project knowledge is fragmented.
Claude.ai Projects are not usable from Claude Code and do not fit repos with thousands of files.
Confluence was ruled out as the knowledge store by the project sponsor.
The solution must run on existing Claude subscriptions, not the Anthropic API.

## Decision

- Knowledge lives in each project's GitHub repo under a standard `docs/` layout, plus component cards next to code.
- Behaviour (skills) lives in one org plugin, distributed as Required through an org marketplace synced from this private repo.
- Non-technical users work in Cowork or Chat through the GitHub connector; developers in Claude Code through a local clone.
- Jira, Confluence and Slack are reached through org connectors with each person's own login; the brain links Jira, harvests Slack, and publishes to Confluence one way.
- All knowledge writes go through pull requests reviewed by a named brain owner.

## Options considered

1. Confluence as the brain: rejected by sponsor; weak for developers' Claude Code.
2. Claude.ai Projects: not available in Claude Code; does not scale to large repos.
3. Localhost web app on the Claude Agent SDK: Anthropic's legal page says products built on the Agent SDK should use API keys and forbids apps from offering Claude.ai login or handling Claude credentials; rejected to stay on subscriptions.
4. Custom remote MCP knowledge connector: strong later option, deferred until the pilot shows the gaps.

## Consequences

- No servers to run; costs stay within existing seats and GitHub.
- Skills cannot rely on hooks or agents (not supported in Chat).
- Brain quality depends on the brain owner role and sprint rituals.
- PMs need GitHub accounts with repo access.
- Unverified until the pilot: GitHub connector write access from Cowork, search quality on large repos.

## Sources

- claude.com/docs/plugins/platform-support (component support by app)
- support.claude.com article 13837433 (org plugin marketplaces, Required distribution, Claude Code install)
- code.claude.com/docs/en/legal-and-compliance (authentication and Agent SDK policy)
