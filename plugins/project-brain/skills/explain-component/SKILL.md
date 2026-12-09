---
name: explain-component
description: >
  This skill should be used when someone wants a component explained, especially a
  non-technical person: "explain the Hero component", "what fields does the Promo Card
  have", "which component should I use for X", "what variants are there", "can authors
  change the banner colour", "list all components". It reads the component card first
  and the code only when needed.
metadata:
  version: "0.1.0"
---

# Explain a component

Load the `project-brain:brain-standard` skill first.

## Steps

1. Locate the brain. Read `docs/components/INDEX.md` (the generated catalogue).
2. For "list all components" or "which component for X": answer from the catalogue's name and summary columns; open cards only for the top candidates.
3. For one component, read its card (`<component folder>/README.md`). Explain:
   - What it is for, in one or two sentences.
   - What content authors fill in (fields, required or optional).
   - Variants and when to use each.
   - Business rules and gotchas.
   - Related decisions (linked).
4. Read the component's code only if the card is missing, older than its last code change, or the user is a developer asking about implementation. If the card is missing or wrong, say so and offer to draft one (`project-brain:capture`).
5. Cite the card path and any decision used.

## Style

For non-technical readers: no prop names, no code, describe fields as the author sees them in the CMS. For developers: include props, rendering and data source details.
