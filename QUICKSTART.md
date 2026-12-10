# Project Brain: quick start (for PMs, BAs, QA, designers and delivery managers)

You do not need GitHub skills for this.
You talk to Claude; Claude looks things up and records knowledge for you.

## Try it first

Before your own project is set up, make sure you can see the demo repo (`project-brain-demo`) and say "Work on Harbourline website". Everything in it is sample data.

## One-time setup (about 2 minutes)

New computer, or the GitHub connector will not connect? Open the [setup page](https://claude.ai/artifact/YTrJgVzo7C8LRr4167ELPT): download two files and click through six steps, or paste one line and let Claude guide you. Reference: [the full setup guide](docs/guides/non-technical-setup.md).

1. Open Claude (the desktop app with **Cowork**, or claude.ai).
   The **Project Brain** plugin is already installed by your admin.
2. Open **Connectors** and click **Connect** on:
   - **GitHub** (to read project knowledge)
   - **Atlassian** (Jira and Confluence)
   - **Slack** and/or **Microsoft 365** (if your team uses them)
   Sign in with your own work accounts.
3. Make sure you can see the project's GitHub repo.
   If not, ask the project's tech lead for read access.

Tip: Cowork gets extra safety checks that Chat does not, so prefer Cowork.

## Talk to it

Always name the project first.
Claude starts every answer with **"Working on: <project> (<client>)"** so you know it is looking at the right one.

| You want to | Say |
|---|---|
| Start | "Work on Acme website" |
| Understand a component | "What does the Hero banner do? What can authors change?" |
| Know why | "Why is video autoplay turned off?" |
| Status | "What's blocking the release?" |
| Risks | "What are the open risks?" |
| What the client signed off | "What has the client approved this month?" |
| Get up to speed | "Onboard me to Acme website, I'm the new BA" / "Catch me up on the last 2 weeks" |
| Record a decision | "Capture: the client approved the dark footer today" |
| Save meeting notes | Paste the notes, then "Capture these meeting notes" |
| Record a risk | "Add a risk: the payment API sandbox is down until Friday" |
| Record a client change request | "The client asked for a second hero variant, capture it as a change request" |
| Create Jira tickets | "Create tickets for the action items from today's meeting" |
| Publish a report | "Publish this week's status report to Confluence" |
| All my projects | "Portfolio status for my projects" |
| Leaving a project | "I'm leaving Acme website at the end of the month, help me hand over" |

## What the replies mean

| Claude says | Meaning | What you do |
|---|---|---|
| "Working on: X (Client)" | It is using that project | Check it is the right one |
| "Not in the project brain yet" | Nobody has recorded this | Ask a person; then say "capture it" |
| "Here are the files I'll propose... OK?" | It wants your yes before recording anything | Read it, reply yes or ask for changes |
| "I filed a brain inbox item ACME-123" | Your knowledge is waiting for the tech lead's approval (usually within 2 working days) | Nothing; it appears in the brain once approved |
| "Was this useful?" | Quality check | Reply yes, no or partly; it helps improve the brain |
| "secret-guard blocked this" | It found a password, key, email or phone number | Remove it; use a role ("client PO") instead of contact details |

## When something goes wrong

| Problem | Fix |
|---|---|
| "I can't find that project" | Use the client and project name, or ask your delivery manager to add it to the project registry |
| It cannot read the repo | Reconnect GitHub in Connectors; ask the tech lead for repo access |
| Jira, Confluence or Slack not found | Connect that connector; you only see what your own account can see |
| My captured note never appeared | Ask the brain owner named in the reply; it is waiting in the Jira brain inbox |
| The answer looks wrong or old | Say "this is wrong, the right answer is...": Claude will capture the correction |
| It mentions another client's project | Stop, say "wrong project", and tell your delivery manager |

## Rules to remember

- Claude never posts to Jira, Confluence, Slack or Teams without showing you the exact text and getting your yes.
- Never paste passwords, keys or personal contact details.
- One project per conversation. Start a new conversation for another client.
