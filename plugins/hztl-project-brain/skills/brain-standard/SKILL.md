---
name: brain-standard
description: >
  This skill should be used when someone asks how the project brain is organised:
  "where should this go", "how is the brain organised", "what goes in decisions vs
  business rules", "what frontmatter does a component card need", "what is the brain
  standard", "how do I record a risk or a client approval", or "what are the rules for
  writing to the brain".
metadata:
  version: "0.3.0"
---

# Project Brain Standard

Read `${CLAUDE_SKILL_DIR}/references/standard.md` (the `references/` folder next to this SKILL.md) and answer from it.

- For "where should X go": answer with the destination from section 3, the required frontmatter from section 4, and one example file name.
- For "how does writing work": explain section 7 in plain language: in Claude Code a pull request; in Cowork or Chat a Jira "brain inbox" item that the brain owner turns into a pull request.
- Quote the relevant rule; do not paraphrase it into something stricter or looser.
- If the user wants to record something, offer `/hztl-project-brain:capture`.
