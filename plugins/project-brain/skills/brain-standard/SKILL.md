---
name: brain-standard
description: >
  This skill should be used before reading from or writing to any project brain
  (a repo with docs/INDEX.md and docs/brain.yaml), and whenever another project-brain
  skill says "load the brain standard". It defines where each kind of project knowledge
  goes, the required frontmatter, the hot/warm/cold lifecycle, size budgets and the
  safe-write rules. Also use when the user asks "where should this go", "how is the
  brain organised" or "what is the brain standard".
metadata:
  version: "0.1.0"
---

# Project Brain Standard

The single rulebook every project-brain skill follows. Apply it exactly; do not invent new folders or fields.

## 1. Locate the brain

1. If the working folder (Claude Code or a Cowork local folder) contains `docs/INDEX.md`, use the local files.
2. Otherwise use the GitHub connector. If the user has not named a repo, ask: "Which project (GitHub repo) should I use?" Read files from the default branch.
3. Always read, in this order, before doing anything else:
   - `docs/brain.yaml` (project keys for Jira, Confluence, Slack)
   - `docs/INDEX.md` (the map)
   - `docs/project/state.md` (current state, the hot tier)
4. If `docs/INDEX.md` does not exist, stop and say: "This repo has no project brain yet. Ask the project's brain owner to run /project-brain:setup in Claude Code."

## 2. Layout

```
CLAUDE.md                     developer rules, under 150 lines, links to docs/INDEX.md
AGENTS.md                     one line pointing to CLAUDE.md
docs/
  INDEX.md                    the map (links only, under 100 lines)
  brain.yaml                  project connections and owners
  project/
    state.md                  HOT: current state, rewritten each sprint
    overview.md               what, for whom, goals, scope in/out
    stakeholders.md           roles and who decides what (no personal contact data)
    environments.md           environments, URLs, deploy flow (no secrets)
    glossary.md               client terms and our terms
  decisions/                  NNNN-short-title.md, plus generated README.md index
  business-rules/             one file per domain: content, forms, seo, analytics, ...
  meetings/YYYY/              YYYY-MM-DD-topic.md summaries
  how-to/                     runbooks
  components/INDEX.md         GENERATED component catalogue
  archive/YYYY-QN/            COLD: superseded and old material
<component folder>/README.md  one component card per component, next to its code
```

Large projects: any folder holding more than about 15 docs gets its own `INDEX.md`, and the parent index links to that index, never to the individual files. Monorepos with several sites get one brain per site (`sites/<site>/docs/INDEX.md`); the root `docs/INDEX.md` lists the brains.

## 3. Routing: where each fact goes

| Information | Destination | Never |
|---|---|---|
| Why we chose X, trade-offs | `docs/decisions/NNNN-*.md` | Only inside meeting notes |
| What a component does, its fields, variants, gotchas | that component's `README.md` | A central doc |
| Client or business rule (forms, SEO, content, legal) | `docs/business-rules/<domain>.md` | `CLAUDE.md` |
| Meeting outcome | `docs/meetings/YYYY/` summary; promote decisions to `decisions/` | Raw transcript |
| Ticket status, sprint progress, bugs | Stays in Jira; docs link the key (ACME-142) | Copied into the repo |
| Conversation | Stays in Slack; only the resulting fact is captured | Chat logs in the repo |
| Client-facing published document | Confluence, generated from the brain by `publish` | Edited in two places |
| Build commands, code conventions | `CLAUDE.md` | `docs/` |
| Terminology | `docs/project/glossary.md` | Redefined in every file |
| Current focus, open questions, recent decisions | `docs/project/state.md` | Spread across files |
| Passwords, keys, tokens, client personal data | Nowhere in the repo | Anywhere in git |

One fact, one file. Everywhere else links to it.

## 4. Frontmatter

Every brain doc starts with YAML frontmatter. Required fields by `type`:

| type | Required fields |
|---|---|
| `component` | title, type, owner, status, last_reviewed |
| `decision` | title, type, status, date, deciders |
| `meeting` | title, type, date |
| `rule` | title, type, owner, status, last_reviewed |
| `guide` | title, type, owner, last_reviewed |
| `state` | title, type, last_reviewed |

Allowed `status`: `draft`, `active`, `deprecated`, `superseded`, `archived` (decisions may also be `proposed` or `rejected`).
Optional: `jira` (key or list), `supersedes`, `superseded_by`, `related` (list of paths), `tags`.
Dates are ISO `YYYY-MM-DD`.

## 5. Lifecycle (hot, warm, cold)

- HOT: `docs/project/state.md`. Read first, always. Holds what is live, in progress, blocked, open questions, and decisions from the last 30 days.
- WARM: `active` decisions, component cards, business rules, guides. Read when the question needs them.
- COLD: `docs/archive/`. Read only when the user asks about history ("why did we change", "what was the original plan").

Rules:
1. Never delete knowledge. Supersede it: new doc gets `supersedes: 0007`; old doc gets `status: superseded` and `superseded_by: 0019`, and moves to `docs/archive/YYYY-QN/` during consolidation.
2. When two docs disagree, the `active` one with the newest `date`/`last_reviewed` wins. Say so in the answer.
3. Meeting summaries older than 60 days are rolled into a monthly digest and archived by `consolidate`.

## 6. Budgets (CI enforces)

- Any `INDEX.md`: under 100 lines.
- Any other doc: under about 300 lines; split by sub-topic when larger.
- `CLAUDE.md`: under 150 lines.
- `state.md`: one screen, under 80 lines.

## 7. Safe writes

- Never commit to the default branch. Create branch `brain/YYYY-MM-DD-<slug>`, commit, open a pull request titled `docs(brain): <summary>`. The brain owner (CODEOWNERS) reviews.
- Change only files under `docs/` and component `README.md` files. Never touch code.
- Before any write to Jira, Confluence or Slack, show the exact content and target (project, page, channel) and wait for an explicit "yes". Never post to a client-facing space or channel without that confirmation.
- Never write secrets, credentials or personal data (emails, phone numbers) into any file.
- If the GitHub connector cannot create branches or pull requests, output the finished file contents and the target paths, and tell the user to hand them to a developer.

## 8. Answer and citation style

- Cite every fact with its source: a repo path (`docs/decisions/0019-autoplay-off.md`), a Jira key, a Confluence page title, or a Slack channel and date.
- If the brain does not contain the answer, say "Not in the project brain yet" and offer to capture it once the user knows the answer. Never guess.
- Write for a non-technical reader unless the user is clearly a developer.
