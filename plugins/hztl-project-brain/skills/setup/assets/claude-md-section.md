
## Project knowledge (project brain)

- The project brain is in `docs/`. Start at `docs/INDEX.md`; read `docs/project/state.md` for the current state.
- Why things are the way they are: `docs/decisions/`. Client rules: `docs/business-rules/`. Risks and approvals: `docs/delivery/`. CMS model: `docs/cms/`. Each component has a `README.md` card next to its code.
- Live work status is in Jira (`docs/brain.yaml` has the project key); do not copy status into docs.
- When you change a component's props, fields or behaviour, update its card in the same PR.
- When a decision is made while coding, record it with `/hztl-project-brain:capture`.
- Before committing brain changes run `node scripts/brain-check.mjs --write`; CI fails if generated indexes are out of date.
- Never edit blocks between `<!-- brain:*:start -->` and `<!-- brain:*:end -->`; they are generated.
