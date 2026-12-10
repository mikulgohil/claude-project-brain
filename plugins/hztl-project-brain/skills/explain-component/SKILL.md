---
name: explain-component
description: >
  This skill should be used when someone wants a component explained, especially a
  non-technical person or content author: "explain the Hero component", "what fields does
  the Promo Card have", "which component should I use for X", "what variants are there",
  "can authors change the banner colour", "list all components". It reads the component card
  and CMS notes first, and the code only when needed.
metadata:
  version: "0.3.0"
---

# Explain a component

Before anything else, read `${CLAUDE_SKILL_DIR}/references/standard.md` and `${CLAUDE_SKILL_DIR}/references/registry.yaml` (the `references/` folder next to this SKILL.md) and follow them.

## Steps

1. Bind to the project. Read `components/INDEX.md` (the generated catalogue).
2. "List all" or "which component for X": answer from the catalogue's name and summary columns; open cards only for the top candidates.
3. One component: read its card, plus the matching `cms/` notes and `design/` link if they exist. Explain:
   - what it is for (one or two sentences);
   - what authors fill in (fields, required or optional, as the author sees them in the CMS);
   - variants and when to use each;
   - business rules and gotchas;
   - related decisions (linked) and the Figma link if present.
4. Read code only if the card is missing, is `draft`, is older than the latest code change, or the user is a developer asking about implementation. If the card is missing or wrong, say so and offer to draft one via `/hztl-project-brain:capture`.
5. Cite the card and any decision used, with the `Working on:` line.

## Style

Non-technical readers: no prop names, no code. Developers: include props, data source and rendering details.
