---
name: setup
description: >
  This skill should be used by a project's brain owner (usually the tech lead) in Claude
  Code, inside a local clone, when they say "set up the project brain", "add the brain to
  this repo", "bootstrap project knowledge", "upgrade the project brain", or "draft
  component cards for all components". It installs the standard layout, drafts the project
  docs and every component card from the code, generates CODEOWNERS, adds the CI check,
  verifies branch protection, and opens one pull request.
metadata:
  version: "0.3.0"
---

# Set up or upgrade a project brain

Before anything else, read `${CLAUDE_SKILL_DIR}/references/standard.md` (the `references/` folder next to this SKILL.md) and follow it.
Claude Code only, inside a local clone. In Cowork or Chat, stop: "Setup needs a developer: ask the brain owner to run /hztl-project-brain:setup in Claude Code."

The template is at `${CLAUDE_SKILL_DIR}/assets/template/` (the `assets/template/` folder next to this SKILL.md).

## Steps

1. Preflight
   - Git repo, clean working tree. Create branch `brain/YYYY-MM-DD-setup`.
   - If `docs/INDEX.md` exists: upgrade mode. Add only missing files, never overwrite; then update `scripts/brain-check.mjs`, `scripts/brain-scan.mjs` and `.github/workflows/brain-check.yml` to the template versions (show the diff first).
   - An existing `docs/` folder for other purposes stays; add the brain alongside and link existing docs from `docs/INDEX.md`.
2. Interview the brain owner in one message (accept "skip"):
   - project name, client, one-line purpose
   - Jira project key and board id; Confluence space key and parent page id for published pages
   - Slack channels; Microsoft Teams channels, SharePoint site, Outlook folder (if the team uses Microsoft 365)
   - brain owner and backup owner (GitHub users or teams); PM or BA who may approve meeting and delivery docs
   - where components live (one or more globs, for example `src/components/*` or `packages/*/src/components/*`)
   - CMS (for example Sitecore XM Cloud) and its serialization folder, if any
   - monorepo with several sites? Then one brain per site: repeat steps 3 to 8 with `brain_path` `<site>/docs`.
3. Copy the template (respecting step 1): `docs/**`, `AGENTS.md`, `.github/workflows/brain-check.yml`, `scripts/brain-check.mjs`, `scripts/brain-scan.mjs`.
4. Fill `docs/brain.yaml` from the interview. Set `harvest.last_run` and every `last_reviewed` to today.
5. CODEOWNERS: render `${CLAUDE_SKILL_DIR}/assets/CODEOWNERS.template` replacing `{{BRAIN_OWNER}}`, `{{BACKUP_OWNER}}`, `{{DOCS_APPROVER}}`, and one `{{CARD_PATTERN}}` line per component glob (glob + `/README.md`). Append to an existing CODEOWNERS instead of replacing. No placeholder may remain (CI fails on it).
6. `CLAUDE.md`: append `${CLAUDE_SKILL_DIR}/assets/claude-md-section.md` once (in upgrade mode, replace an older `## Project knowledge (project brain)` section with the current one, so Claudes without the plugin, such as Claude in Slack, get its rules), or create a short `CLAUDE.md` from the package scripts plus that section. Keep it under 150 lines. Also copy `${CLAUDE_SKILL_DIR}/assets/brain-rule.md` to `.claude/rules/brain.md` and set its `paths:` to the component globs.
7. Draft project docs from the repo and connectors: `overview.md`, `environments.md` (variable names only, never values), `glossary.md`, `state.md` (Jira current sprint), `cms/` (templates and renderings from the serialization folder, if any), `integrations/` (one file per external API found in code). Mark inferred content `status: draft` or say "draft" in the text.
8. Component cards: for each component folder matching the globs without a card, create `README.md` from `docs/components/_card-template.md`, written from the code (props, CMS fields, variants, data source), `status: draft`. If the `card-drafter` agent is available, dispatch it in parallel batches of about 15 components; otherwise work in batches and report progress.
9. Run `node scripts/brain-check.mjs --write`, then `node scripts/brain-check.mjs --report`; fix every error.
10. Branch protection check: run `gh api repos/<owner>/<repo>/branches/<default>/protection`. Report pass or fail for: pull request required, code-owner review required, `brain-check` status check required. Do not change settings; list what the owner must turn on.
11. Commit and open one PR `docs(brain): set up project brain`. PR body: what was created, number of draft cards, the branch protection report, and this checklist:
    - [ ] Review `overview.md`, `stakeholders.md`, `environments.md`
    - [ ] Spot-check 10 cards, flip reviewed ones to `status: active`
    - [ ] Turn on the branch protection items marked fail
    - [ ] Give PMs read access to the repo (they capture through the Jira brain inbox)
    - [ ] Fill `docs/qa/golden-questions.md` with 10 real questions and answers
    - [ ] Optional: schedule `/hztl-project-brain:ingest` nightly and `/hztl-project-brain:harvest` weekly as Claude Code cloud scheduled tasks
12. Registry: output the YAML entry for this project (name, client, aliases, repo, brain_path, brain_owner, phase) and tell the owner to send it to the plugin admin for `standard/registry.yaml`.

## Do not

- Change code files.
- Copy secret values from env files.
- Mark machine-drafted content `active`.
- Change GitHub settings.
