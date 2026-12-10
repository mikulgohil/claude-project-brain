---
name: onboard
description: >
  This skill should be used when someone is new to a project or returning after time away:
  "onboard me to (project)", "I'm new on this project", "give me the project tour", "catch
  me up", "what changed while I was away", "what do I need to know about (project)". It
  gives a guided, role-aware tour built from the project brain.
metadata:
  version: "0.3.0"
---

# Onboard someone to a project

Before anything else, read `${CLAUDE_SKILL_DIR}/references/standard.md` and `${CLAUDE_SKILL_DIR}/references/registry.yaml` (the `references/` folder next to this SKILL.md) and follow them.

## Steps

1. Bind to the project. Ask the person's role if unknown (PM, BA, QA, designer, developer, content author, delivery manager, client stakeholder) and whether this is a first look or a catch-up.
2. First look, one short section at a time, pausing for questions:
   1. What the project is and for whom (`overview.md`)
   2. Who decides what (`stakeholders.md`)
   3. Where we are now (`state.md`) and the top 3 risks (`delivery/raid-log.md`)
   4. The 5 decisions that most shape the project (active decisions most linked from other docs)
   5. Role pack:
      - PM, BA, delivery manager: business rules, approvals, change requests, Jira board
      - QA: environments, `qa/`, business rules
      - Designer: `design/`, component catalogue, accessibility rules
      - Developer: `CLAUDE.md`, environments, how-to guides, `cms/`, `integrations/`, component catalogue
      - Content author: `content/author-guide.md`, component catalogue in plain language
      - Client stakeholder: only non-`internal` docs; overview, approvals, milestones
   6. Glossary terms they will hear in meetings
3. Catch-up: decisions, approvals, change requests, rule changes and state changes since their date (default 30 days), from dates and git history.
4. End with "Things to ask a person": open questions from `state.md` relevant to the role, with the owner role from `stakeholders.md`.
5. Cite every file used.
