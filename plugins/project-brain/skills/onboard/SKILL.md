---
name: onboard
description: >
  This skill should be used when someone is new to a project or returning after time
  away: "onboard me to <project>", "I'm new on this project", "give me the project
  tour", "catch me up", "what do I need to know about <project>". It gives a guided,
  role-aware tour built from the project brain.
metadata:
  version: "0.1.0"
---

# Onboard someone to a project

Load the `project-brain:brain-standard` skill first.

## Steps

1. Locate the brain. Ask the person's role if unknown (PM, BA, QA, designer, developer, content author) and whether this is a first look or a catch-up.
2. First look, in this order, one short section each, pausing after each for questions:
   1. What the project is and for whom (`overview.md`)
   2. Who decides what (`stakeholders.md`)
   3. Where we are now (`state.md`)
   4. The 5 decisions that most shape the project (pick `active` decisions most linked from other docs)
   5. Role-specific: PM/BA gets business rules and Jira board; QA gets environments and rules; developers get `CLAUDE.md`, environments, how-to guides and the component catalogue; authors get the component catalogue in plain language
   6. Glossary terms they will hear in meetings
3. Catch-up: summarise decisions, rule changes and state changes since the date they give (or 30 days), using `last_reviewed`, decision dates and git history.
4. End with "Things to ask a person": open questions from `state.md` relevant to their role, with the owner from `stakeholders.md`.
5. Cite every file used.
