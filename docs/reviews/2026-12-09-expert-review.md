# Expert review of v0.1 (2026-12-09)

Six independent reviewers, each read-only and briefed separately: architecture (plan roaster), security, Claude platform verification, gap research, adoption and delivery (PM, delivery manager, information architect), engineering and QA.
Facts marked VERIFIED were quoted from official docs by the reviewer; everything else is reviewer judgement.

## Verdict

The architecture holds: repo as the store, one org plugin as behaviour, PR-reviewed writes.
No Anthropic feature replaces it; Claude memory is per user and there is no shared org memory (VERIFIED, support.claude.com memory article).
But v0.1 is not pilot-ready: the PM write path does not exist, rules depend on an unverified skill-to-skill load, the checker breaks on common real-world files, and agency concerns (multi-client safety, delivery governance) are thin.
Architecture score from the roaster: 5/10 until the write path is solved.

## The five findings that change the design

1. **The GitHub connector is read-only (VERIFIED).**
   It retrieves file names, file contents and branch content; it cannot create branches, commits or pull requests (claude.com/docs/connectors/github).
   Cowork runs in an isolated cloud environment and cannot push without a local clone (claude.com/docs/cowork/safety).
   So "PMs capture into a PR from Cowork" does not work as built. This is the single weakest point.
2. **Skill-to-skill loading is only documented for Claude Code.**
   Every skill says "load brain-standard first"; in Chat and Cowork that is unverified.
   Fix: each skill ships the rules it needs (generated copy under its own `references/`, checked in CI).
3. **Untrusted content can steer the skills (security, High).**
   Capture and harvest ingest Slack, Jira, Confluence and email text written by clients and guests, then write to repos, Jira, Confluence and Slack.
   No rule says that text is data, not instructions.
4. **Cross-client mistakes are the biggest trust risk at agency scale.**
   One session can touch several clients; nothing binds a session to one brain or shows the client on every write.
   PMs also know client names, not repo slugs.
5. **The CI workflow pushes to the default branch.**
   That push is rejected under branch protection (so indexes freeze), or becomes an unreviewed writer if exempted.

## Findings by reviewer (condensed)

### Architecture
- Brain-owner overload: about 100 draft cards, every capture PR, weekly harvest, sprint consolidate, across many projects; staleness only warns, so nothing forces upkeep.
- Sitecore truth also lives in templates, renderings and content, not only the frontend repo: add a `cms/` section.
- Monorepo sub-brains are described, not implemented; `brain.yaml` needs a `brain_path`.
- Non-GitHub repos have no PM path; plugin updates ship to everyone at once (use a canary group where Enterprise groups allow).

### Security
- High: prompt injection (finding 3), CI push (finding 5), "docs only via PR" enforced only by prose, cross-client leakage (finding 4).
- Medium: capture confirms a plan, not the final file contents; `work` batch confirmation covers transitions; `internal: true` is used by publish but never defined; secrets and PII rules are prose only (need a scanner in CI); CODEOWNERS covers only `src/components/**/README.md`; actions not SHA-pinned, no top-level `permissions: {}`.
- Low: link resolution not confined to the repo root; `]` in titles breaks generated tables; private-channel material needs an explicit "OK to record".
- Hooks: gate every hook on `docs/brain.yaml` existing (Required plugins fire in every developer session), fail open, zero dependencies, share one scanner module with CI. Drop main-guard (branch protection is the real control).

### Claude platform (VERIFIED unless marked)
- Frontmatter: keep only `name`, `description`, `metadata` (claude.ai rejects other keys such as `argument-hint`).
- Bundled files: use `${CLAUDE_SKILL_DIR}`; Claude Code and Cowork substitute it, Chat copies the skill folder into its sandbox.
- Agents and hooks load in Cowork and Claude Code, not Chat; where Cowork hooks execute and whether Node exists there is UNVERIFIED.
- No documented org-wide instructions for Chat; the org plugin is the only org-wide carrier. A plugin-root `CLAUDE.md` is not loaded.
- Description limit 1,024 characters (ours are 292 to 476).

### Gap research (VERIFIED with dates)
- Cloud scheduled tasks run on subscription usage, belong to one person's account, research preview except Enterprise with unified Chat and Cowork: usable for nightly harvest and consolidate.
- Microsoft 365 connector reads SharePoint, OneDrive, Outlook and Teams with each user's permissions; transcripts only by URI; Purview sensitivity-label blocking GA 2026-12-02.
- Claude analytics for Claude Code (active users, sessions, PRs) exist; nothing measures brain usage or answer quality.
- New this fortnight: Projects with parallel threads (beta, 2026-11-30), Claude in Slack GA on Team and Enterprise (2026-12-08), read-only GitHub access for Slack users (2026-12-07). Slack could become the PM front door for `ask`.
- Managed-policy `CLAUDE.md` via MDM enforces developer rules that cannot be excluded.

### Adoption and delivery
- P1: one-page non-technical quickstart with example prompts and a troubleshooting table; project registry (client name to repo) and "Working on: X" on every answer; RAID log and client approvals; new doc types (`risk`, `approval`, `change-request`) and `internal`; backup brain owner and PR-age warning; let PMs approve meeting and delivery docs.
- P2: portfolio view across projects; change requests; handover and offboarding skill; QA, design (Figma links), integrations, author-guide sections; split `state.md` into a PM-owned part and generated parts; more roles and a retro ritual.
- P3: archive moves break deep links; `phase: closed`; audit snapshots; plain-language source links.

### Engineering and QA (all reproduced)
- High: CRLF and BOM files drop frontmatter keys; YAML block lists fail; the generated component index exceeds its own 100-line budget at about 83 components and then freezes on main; a `%` in a link crashes the script.
- Medium: false link errors (`/abs` paths, `tel:`, parentheses, HTML comments, `~~~` fences) and unchecked links (angle brackets, reference style); `brain.yaml` regex picks the wrong `glob:` and reads commented lines; invalid and future dates pass; only root `docs/` validated in monorepos and cards from `storybook-static/`, `.yarn/` are collected; only `dir/*` globs supported; duplicate decision numbers undetected.
- Workflow: no concurrency guard; `[skip ci]` suppresses other CI on main; no branch filter; Node 20 is end of life.
- CODEOWNERS: the `@brain-owner` placeholder silently assigns nobody.

## v0.2 plan

### P0 - before any pilot
1. **New PM write path: the brain inbox.**
   In Cowork or Chat, `capture` files each proposed change as a Jira issue in the project (label `brain-inbox`, full file contents in the description), which uses verified Atlassian write tools.
   A new `ingest` skill, run by the brain owner in Claude Code or as a nightly cloud scheduled task, turns inbox issues into one PR and closes them with the PR link.
   In Claude Code, `capture` keeps opening PRs directly.
   Parallel spike: admin adds GitHub's official remote MCP server as a custom connector; if OAuth and PR creation work from Cowork, PMs get direct PRs and the inbox becomes the fallback.
2. **Self-contained skills:** a build script copies the standard into each skill's `references/standard.md`; CI fails on drift. `setup` uses `${CLAUDE_SKILL_DIR}`.
3. **Safety rules in the standard:** untrusted-content rule; one brain per session; "Working on: project (client)" on every answer and write; write targets only from `brain.yaml` or the user; show final file contents before writing.
4. **Project registry:** `registry.yaml` in the plugin maps client and project names and aliases to repo and brain path.
5. **Checker v2:** all reproduced bugs fixed; secret and PII scan; new types and `internal`; generated tables excluded from budgets; `**` globs; duplicate numbers; placeholder-owner error.
6. **Workflow v2:** no push to main; PR job regenerates and fails if indexes are stale (inbox PRs are produced by Claude Code, which regenerates before committing); SHA-pinned actions; `permissions: {}`; concurrency; Node 22.
7. **Setup v2:** generates CODEOWNERS from `brain.yaml` and the component glob; checks branch protection and reports pass or fail.

### P1 - during the pilot
- `QUICKSTART.md` for non-technical staff with troubleshooting.
- Taxonomy: `docs/delivery/` (RAID log, approvals, change requests), `qa/`, `design/`, `integrations/`, `content/author-guide.md`, `cms/` (Sitecore templates and renderings).
- `state.md` split into a PM-owned section and generated sections.
- Backup owner, PR-age warning, PM approval for meeting and delivery docs.
- Hooks for Cowork and Claude Code: secret-guard and brain-validate, gated and fail-open, sharing the checker's scanner. Agents: brain-reviewer, card-drafter.
- Measurement: brain metrics in `health`, a "useful? Y/N" line on answers, a 10-question golden set per project re-run monthly.

### P2 - after the pilot
- `portfolio` skill (cross-project RAG view) and `handover` skill.
- Microsoft 365 in harvest (Outlook, Teams, SharePoint; transcripts by link), with sensitivity labels respected.
- Evaluate Claude in Slack as the PM front door for `ask`.
- Monorepo multi-brain support, archive redirect stubs, `phase: closed`, audit snapshots, canary rollout group.

## Decisions needed from the sponsor
1. Accept the brain inbox (Jira) as the default PM write path, with the GitHub custom-connector spike in parallel.
2. Who owns the nightly scheduled task per project (a person's account; research preview outside Enterprise).
3. Repo hosting outside GitHub, client-contract limits on what may be stored in git (still open from earlier).
