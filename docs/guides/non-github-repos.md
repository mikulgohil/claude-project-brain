# Projects whose repo is not on the company GitHub

Claude's GitHub connector only reaches GitHub.
For projects on Azure DevOps, or in a GitHub organisation the client owns and will not connect, mirror the brain read-only into a company GitHub repo.

## How it works

1. The source repo stays where it is, with the normal brain layout and CI.
2. A pipeline copies only brain files (`docs/`, `CLAUDE.md`, `AGENTS.md`, `README.md` cards) to a private mirror repo on every merge to `main`.
3. PMs read the mirror through the GitHub connector, exactly like any other project.
4. Changes never go into the mirror. PM captures still go to the Jira brain inbox; the brain owner runs `/hztl-project-brain:ingest` in a clone of the source repo.

## Azure DevOps

Use `plugins/hztl-project-brain/skills/setup/assets/mirror/azure-pipelines-brain-mirror.yml`.
Its header lists the four setup steps: create the mirror repo, a fine-grained token scoped to that repo only, two pipeline variables (token marked secret), and a registry entry pointing at the mirror.

## Client-owned GitHub organisation

If the client allows a GitHub Action, use the same copy step in a workflow that pushes to the company mirror with a token stored as an Actions secret.
If not, the brain owner can push the mirror from Claude Code after each merge (`/hztl-project-brain:setup` prints the commands in upgrade mode).

## Rules

- The mirror holds no code and no environment files.
- The mirror's README says it is read-only; nobody edits it.
- Check the client contract allows a copy of project documentation outside the client's systems.
