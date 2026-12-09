---
name: setup
description: >
  This skill should be used by a project's brain owner (usually the tech lead) in
  Claude Code, inside a local clone, when they say "set up the project brain", "add
  the brain to this repo", "bootstrap project knowledge", "install the brain
  template", or "draft component cards for all components". It installs the standard
  layout, drafts the project docs and every component card from the code, adds the CI
  check and CODEOWNERS, and opens one pull request.
metadata:
  version: "0.1.0"
---

# Set up a project brain

Load the `project-brain:brain-standard` skill first.
Run in Claude Code inside a local clone of the project repo. In Cowork or Chat, stop and say: "Setup needs a developer: ask the brain owner to run /project-brain:setup in Claude Code."

The template lives in this skill's `assets/template/` folder.

## Steps

1. Preflight
   - Confirm the folder is a git repo with a clean working tree. Create branch `brain/YYYY-MM-DD-setup`.
   - If `docs/INDEX.md` already exists, switch to upgrade mode: only add missing files, never overwrite existing ones; list what was added.
   - If the repo already has a `docs/` folder for other purposes, keep it: add the brain files alongside and link existing docs from `docs/INDEX.md`.
2. Interview the brain owner (one message, all questions, accept "skip"):
   - Project name and one-line purpose; client
   - Jira project key and board id
   - Confluence space key and the parent page id for published pages
   - Slack channels (internal and client)
   - Brain owner GitHub handle or team (for CODEOWNERS)
   - Where components live (glob, for example `src/components/*`), and whether this is a monorepo with several sites
3. Copy the template from `assets/template/` into the repo root (respect step 1 rules). Files: `docs/**`, `AGENTS.md`, `.github/CODEOWNERS`, `.github/workflows/brain-check.yml`, `scripts/brain-check.mjs`.
   - If `.github/CODEOWNERS` exists, append the brain lines instead of replacing.
4. Fill `docs/brain.yaml` from the interview.
5. `CLAUDE.md`: if it exists, append the section in `assets/claude-md-section.md` (once). If not, create a short `CLAUDE.md` from the repo's package scripts and that section. Keep it under 150 lines.
6. Draft project docs from what the repo and connectors can tell you: `overview.md` (README, package.json, site structure), `environments.md` (CI/deploy config, env example files; never secrets), `glossary.md` (domain words in component and field names), `state.md` (from Jira current sprint if connected). Mark anything inferred with `status: draft`.
7. Component cards: for every component folder matching the glob, create `README.md` from `docs/components/_card-template.md` if none exists. Read the component code (props, CMS fields, variants, data source) and write the plain-language sections. Set `status: draft` so reviewers know it is machine-written. For more than about 30 components, work in batches and report progress.
8. Large projects: apply the sub-index rule (more than about 15 docs in a folder gets its own `INDEX.md`). Monorepo with several sites: one brain per site under `sites/<site>/docs/`, root `docs/INDEX.md` lists them.
9. Run `node scripts/brain-check.mjs --write` to generate the indexes, then `node scripts/brain-check.mjs` and fix every error.
10. Commit and open one PR titled `docs(brain): set up project brain`. PR body: what was created, how many cards are `draft`, and this checklist for the brain owner:
    - [ ] Review and correct `overview.md`, `stakeholders.md`, `environments.md`
    - [ ] Spot-check 10 component cards, then flip reviewed ones to `status: active`
    - [ ] Enable branch protection on the default branch (require PR review, require the "brain-check" status)
    - [ ] Allow GitHub Actions to write to the default branch for index regeneration, or regenerate locally
    - [ ] Give PMs read access to the repo (and write if they should open PRs)

## Do not

- Change any code file.
- Copy secrets from env files; write variable names only.
- Mark machine-drafted content as `active`.
