---
title: Payment gateway
type: integration
owner: harbourline-leads
status: active
last_reviewed: 2026-12-05
internal: true
---

# Payment gateway

## What it does for the site
Takes deposits for group booking enquiries.

## Authentication
API key in PAYMENT_GATEWAY_KEY. Never stored in the repo.

## Limits, failure behaviour
Sandbox is unstable (R-003); staging uses a mock.

## Components that use it
- Contact form (group enquiry mode)
