# Spike: direct pull requests for PMs (write-capable GitHub connector)

## Why

The built-in GitHub connector is read-only, so PMs in Cowork and Chat capture through the Jira brain inbox, and the brain owner must run `ingest`.
If a write-capable GitHub connector works, PMs open pull requests directly and the inbox becomes the fallback.

## What to test (org admin + one PM, about 2 hours)

1. Admin adds GitHub's official remote MCP server as a custom connector (Organization settings > Connectors > Add custom connector).
   Use the server URL from GitHub's current MCP documentation; this repo does not hard-code it because it has not been verified here.
2. Scope: give the OAuth app access to one test repo only (a throwaway copy of a project brain is ideal).
3. A PM connects it in Cowork with their own GitHub account.
4. In Cowork, the PM says: "Work on <test project>. Capture: the client approved the light Footer variant." with `write.mode: github-pr` set in the test repo's `brain.yaml`.

## Pass criteria

| Check | Pass |
|---|---|
| Branch created | `brain/YYYY-MM-DD-...` exists |
| Files committed | Only `docs/` or card files changed |
| Pull request opened | Title starts `docs(brain):`, brain owner requested by CODEOWNERS |
| Permissions | The PM's own account authored the commit; branch protection still blocks a direct push to `main` |
| Failure path | Revoking the connector makes capture fall back to the Jira inbox, and it says so |

## If it passes

- Set `write.mode: github-pr` in each project's `brain.yaml` (a reviewed pull request).
- Keep `ingest` for projects without the connector.
- Record the outcome in `docs/decisions/` of this repo.

## If it fails

Keep `write.mode: inbox`. Record what failed (OAuth, missing tools, permissions) so the spike can be repeated when the connector changes.
