---
paths:
  - "src/components/**"
---

# Component cards stay in sync (project brain)

When you change a component's props, CMS fields, variants or behaviour, update that component's `README.md` card in the same change, and set its `last_reviewed` to today.
If the component has no card yet, create one from `docs/components/_card-template.md` with `status: draft`.
Never put secrets or personal data in a card.
