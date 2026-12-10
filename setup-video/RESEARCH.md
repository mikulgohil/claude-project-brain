# What the real Claude app looks like (for the setup video and the setup page)

Observed 2026-12-10 with `agent-desktop` (1.3.1) on Claude desktop **18.57950.2**, macOS, a Horizontal Enterprise account.
Read-only exploration: views were opened and menus opened and closed; nothing was added, connected or changed. The app was left in Code mode, as found.
Screenshots are in the session scratchpad only (they show personal and client names, so they are not committed).

## Layout

- A **mode switch** at the top left with two options: **Claude** and **Code** (accessibility names "Claude" and "Code" in radiogroup "Mode"). There is no separate "Cowork" or "Chat" label.
- **Claude mode** sidebar: New, Search, Projects, Meetings (Beta), Artifacts, Scheduled, Explore (Beta), **Plugins**; then Pinned and Recents; account at the bottom.
- **Code mode** sidebar: New, Search, Artifacts, On-call, Plugins, More; then sessions grouped by folder. The composer has an environment picker, a folder picker and a branch picker.
- Claude mode composer: "How can I help you today?", a **"Project or folder"** picker under it, model and "Auto".

## Plugins (one page for plugins, connectors and skills)

- Sidebar **Plugins** opens a page titled **Plugins** with a search box, tabs **All / Connectors / Skills**, a filter, and an **Add** button.
- **Add** menu: **Upload plugin**, Add custom connector, Create a plugin, Create with Claude, **Add marketplace**.
- Sections: **Your plugins**, **Shared with you**, **From your organization** (admin-provided plugins, skills and connectors, some marked "Auto-connect"), **Most used**.
- Connectors (Atlassian, Microsoft 365, Google Drive, and so on) are listed on this page; there is no "Customize > Connectors".
- GitHub was not in the first screen of the Connectors tab; the search box could not be typed into without headed mode, so where GitHub appears is **not yet confirmed**.

## What this means

| Our current wording | Real app (18.57950.2) |
|---|---|
| Customize (or Explore) > Plugins | **Plugins** in the sidebar (Explore is a separate Beta item) |
| Customize > Plugins > Add > Upload plugin | **Plugins > Add > Upload plugin** |
| Customize > Connectors | **Plugins > Connectors** tab |
| Cowork > new project > Use an existing folder | **"Project or folder"** picker under the message box > **Add folder** (also "New project" and "Search projects") |
| Code tab "next to Chat and Cowork" | **Claude / Code** switch at the top left |

The setup page, `setup/CLAUDE-SETUP.md`, `setup/CLAUDE-CODE-SETUP.md` and the installer "START HERE" text all use the old wording and need updating before the video is built, because the video mirrors the page.

## Project or folder picker (confirmed)

Claude mode, new conversation: under the message box, **Project or folder** opens a menu with "Search projects", **New project** and **Add folder**. This replaces the old "Cowork > Use an existing folder" step.

## agent-desktop on this app (what worked, what did not)

- Worked headless: `launch`, `list-windows`, `screenshot --app Claude`, `find`, `click` on links, buttons and radio buttons, opening and closing menus with `press escape`.
- Did not work: `type` into the Plugins search box (headless: not delivered; headed: `ACTION_NOT_SUPPORTED`); `scroll` on the plugin list (page did not move).
- Headed `click` focused the window, macOS moved it, and the click landed on the old coordinates: it opened the Artifacts "+" menu instead of the search box. Nothing was created; a headed Escape closed it. Avoid headed clicks on this app; for typed states, overlay the text in the video instead.
- The app shows MCP start-up warnings (Azure MCP Server, pencil) from this machine's own setup: crop them out.

## Still to confirm

- Where the **GitHub** connector appears and its Connect flow: not in the first screens of Plugins or "All plugins (most used first)"; search and scrolling could not be driven. Ask Mikul, or check the help centre's current wording.
- The Code mode folder picker for "choose Documents".
- Whether people on other plans or older app versions see the same layout.
