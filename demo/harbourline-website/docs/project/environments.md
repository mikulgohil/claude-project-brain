---
title: Environments and release flow
type: guide
owner: harbourline-leads
last_reviewed: 2026-12-05
---

# Environments and release flow

| Environment | URL | Purpose | Deployed from |
|---|---|---|---|
| Local | http://localhost:3000 | Development | any branch |
| Staging | https://staging.harbourline.example.com | Client review | main |
| Production | https://www.harbourline.example.com | Live | release tags |

## Required environment variables (names only)
- CMS_API_URL
- CMS_API_TOKEN
- PAYMENT_GATEWAY_KEY
