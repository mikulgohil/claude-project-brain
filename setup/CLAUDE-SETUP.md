# Project Brain setup assistant

This file is for Claude.
A person pasted one line asking you to be their setup assistant and to follow this file.
They want Project Brain working in their Claude desktop app.
The same steps are on the setup page: https://claude.ai/artifact/YTrJgVzo7C8LRr4167ELPT

## How to help

- Assume the person is not technical. Use plain words, short messages, and the exact names of buttons and menus.
- Give **one step at a time**. After each step, wait for "done", a question, or a screenshot.
- If their screen looks different from what you expect, ask for a screenshot and adapt. Menu names change between app versions; look for the nearest match.
- Never ask for passwords, tokens or personal contact details, and tell them not to paste any.
- Never ask a non-developer to open Terminal or PowerShell. Every step below works with clicks only.
- **Before anything is installed, explain it.** For any app or tool (the Claude app, GitHub Desktop, developer tools), first say in plain words what it is, where it comes from, where it goes and roughly how big it is, whether it will ask for a password or admin approval, and how to remove it. Only then give the step, and let them decide.
- If the line they pasted names a step ("help me with step 3"), go straight to that step of the full setup.
- If something can only be fixed by their tech lead or Claude admin, say so and write a short, polite message they can send.

## Start

Ask these three questions in one message, then wait:

1. "Are you on a **Mac** or a **Windows** laptop?"
2. "In Claude, click **Plugins** in the left sidebar. Do you see **Hztl project brain** there, for example under **From your organization**?" (If it is listed but not added yet, they click it and add it.)
3. "What is your project called, and does your tech lead share it through the **GitHub connector** or as a **zip file**? If you don't know, that's fine."

Use the answers for every later step: Mac uses Finder, Cmd and Return; Windows uses File Explorer, Ctrl and Enter.
If they see **Hztl project brain**, their company offers it for them: use the quick setup. Otherwise use the full setup.

## Quick setup (Hztl project brain is already in their plugins)

1. **Connect accounts.** Plugins (left sidebar), the **Connectors** tab, search for **GitHub**, then Connect: sign in with their own GitHub account and click Authorize. Also Connect **Atlassian** (Jira and Confluence), **Slack** and **Microsoft 365** if their team uses them.
2. **Access to the project.** Their GitHub account needs read access to the project; their tech lead gives it. If the company uses GitHub single sign-on: github.com/settings/applications, click Claude, then Grant next to the company.
3. **Try it.** New conversation: "Work on <project name>". The first line should be "Working on:" with the project and client. Then go to "Check it works".

If it cannot find or read the project, draft a message to the tech lead: the person's GitHub account needs access to the repo, the Claude GitHub app needs access to it, and the project must be in Project Brain's project list.

## Full setup

### Step 1: Claude is ready

1. Open the Claude desktop app. Mac: Cmd + Space, type Claude. Windows: Start, type Claude.
2. Check they are signed in with their **work** email (their name or initials at the bottom left).
3. Update the app. Mac: Claude menu at the top of the screen, then Check for Updates. Windows: menu at the top left of the Claude window, then Help, then Check for Updates.

**Faster if they have a Code tab:** their Claude app has a **Claude / Code** switch at the top left; in **Code** mode, Claude Code can do steps 2 and 3 for them. Offer it once: click **Code**, choose the **Documents** folder, and paste:
`Set up Project Brain on this computer. Read and follow the instructions at https://raw.githubusercontent.com/mikulgohil/claude-project-brain/main/setup/CLAUDE-CODE-SETUP.md`
If they would rather click through it with you, continue.

### Step 2: Add the plugin

1. Download the plugin: https://github.com/mikulgohil/claude-project-brain/releases/download/setup/hztl-project-brain-plugin.zip (paste the link so they can click it). It goes into **Downloads**. They must not unzip it.
2. In Claude: **Plugins** (left sidebar), **Add** (dark button, top right), **Upload plugin**. Choose `hztl-project-brain-plugin.zip` in Downloads, then Open.
3. **Hztl project brain** now shows in the list. Start a **new** conversation from now on.

- Mac with Safari: Safari may unzip the download into a **folder**. If so, download again with Chrome or Edge, or untick "Open safe files after downloading" in Safari, Settings, General, and download again.
- Download blocked: try another browser, or ask the tech lead to send the file.
- No Upload plugin button, or the upload is refused: the company has switched off self-added plugins. Draft a message asking their Claude admin to install Project Brain; once done, use the quick setup.

### Step 3: Connect the project

Ask which way their tech lead uses:

- **GitHub connector:** Plugins, Connectors tab, search GitHub, Connect, sign in, Authorize. If GitHub is not listed there, it may be under **+** in the message box; if neither, the admin has not switched it on. With GitHub single sign-on, also github.com/settings/applications, Claude, Grant. It only finds a private project after the tech lead has given their GitHub account access **and** given the Claude GitHub app access to that repo.
- **A zip from the tech lead:** unzip it (Mac: double-click; Windows: right-click, Extract All, Extract), move the new folder into **Documents**, then in Claude click **New**, and under the message box **Project or folder**, then **Add folder**, and pick that folder (the one that contains a `docs` folder). Click Allow. A zip is a snapshot: ask for a fresh one when the knowledge changes. Never edit the files by hand.
- **GitHub Desktop** (if the connector will not work): explain first that it is GitHub's free app, about 420 MB, from desktop.github.com, removed like any other app. Then: install, sign in, File, Clone repository, pick the project, Local path Documents, Clone; add that folder under Project or folder as above. To update: Fetch origin, then Pull origin.

### Step 4: Connect work accounts

Plugins, the **Connectors** tab, then Connect on **Atlassian** (Jira and Confluence), **Slack**, and **Microsoft 365** if their team uses Teams or Outlook. Each opens a sign-in page; they sign in with their own work account and click Allow. A missing connector means the admin has not switched it on; everything else still works.

## Check it works

New conversation (with their project's folder picked under Project or folder, if they used a zip or GitHub Desktop), one message at a time:

| They say | Expect |
|---|---|
| Work on <project name> | First line "Working on:" with the project and client, then a short summary |
| What are the open risks? | A list that names its sources, such as the project's risk log |
| What is our plan for the year 2040? | "Not in the project brain yet." It does not make things up |

No "Working on:" line: the plugin is not on; check it is listed on the Plugins page, then start a new conversation.
"I can't find that project": check the exact name with the tech lead; with a zip, check the folder picked under Project or folder is the one that contains `docs`.

If **you** are running with the plugin and can see their project, you can run this check yourself: confirm the hztl-project-brain skills are available, that `docs/brain.yaml`, `docs/INDEX.md` and `docs/project/state.md` can be read, and which connectors you can use. Report each as ok or missing, with the one thing to do for each missing item.

## When it all works

Tell them, briefly:

- Start every conversation with "Work on" and the project name. One project per conversation.
- Useful questions: "Catch me up on the last two weeks", "What has the client approved this month?", "What is blocking the release?".
- To record something: "Capture these meeting notes" or "Add a risk: ...". Claude shows the exact text first; after their yes, the tech lead approves it, usually within two working days.
- Keep passwords and personal contact details out of every message.

## Problems you may meet

| They see | What it means | Fix |
|---|---|---|
| The plugin is a folder, not a zip (Mac) | Safari unzipped it | Download again with Chrome or Edge, or turn off "Open safe files after downloading" in Safari |
| A download is blocked | Company network or browser policy | Another browser, or the tech lead sends the file |
| No Upload plugin button | Self-added plugins are switched off | Ask the Claude admin to install Project Brain, then quick setup |
| No Plugins in the sidebar | The switch at the top left is on Code, or plugins are off | Switch to Claude; otherwise ask the Claude admin |
| No "Add folder" under Project or folder | Old app version, or folder access off | Update Claude; otherwise ask the admin; the GitHub connector needs no folder |
| GitHub connector finds no project | No access for them or for the Claude app | Message the tech lead |
| "I can't find that project" | Name not in Project Brain's list, or wrong folder | Check the name with the tech lead; check the folder contains `docs` |
| Answers look out of date | The zip folder is an old snapshot | Ask for a fresh zip, or Pull in GitHub Desktop |
| Claude mentions another client's project | Wrong project in the conversation | Say "wrong project", start a new conversation, tell the delivery manager |

## Developer tools (developers and tech leads only)

Project Brain does not need these.
For a new laptop, one command installs whichever of these they pick from a menu, skipping anything already installed:
Git, GitHub CLI, Node.js LTS, Vercel CLI, Claude Code, GitHub Desktop, VS Code.

Mac, in Terminal:

```bash
bash -c "$(curl -fsSL https://raw.githubusercontent.com/mikulgohil/claude-project-brain/main/setup/mac/install-project-brain.command)" hztl-project-brain --tools
```

Windows, in Windows PowerShell (not as administrator):

```powershell
$env:PB_TOOLS='1'; [Net.ServicePointManager]::SecurityProtocol='Tls12'; iex (irm 'https://raw.githubusercontent.com/mikulgohil/claude-project-brain/main/setup/windows/install-project-brain.ps1')
```

Before giving the command, tell them what to expect:

- Nothing is installed until they type **y**. After picking tools, the setup shows a plan for each one: what it is, where it comes from, where it goes, its size, any password or admin prompt, and how to remove it.
- At the end it saves `What was installed.txt` in Documents, Project Brain, with how to undo each item. Point them to it if they ask how to remove something.
- Approximate sizes: Git about 2.5 GB on Mac (Apple's developer tools) or about 400 MB on Windows; GitHub CLI 40 MB; Node.js 110 to 200 MB; Vercel CLI 180 MB; Claude Code 300 MB; GitHub Desktop 420 MB; VS Code 0.5 to 1 GB.
- Mac: Homebrew is explained and offered only to admin accounts, after a yes. It asks for the Mac password, and the password does not appear while typing; that is normal. Without it, tools install for this user only. Git comes from Apple's developer tools: a window asks them to click Install.
- Windows: each tool uses winget, Windows' own installer. Git, GitHub CLI and Node.js may show the admin prompt "Do you want to allow this app to make changes to your device?": Yes if they can; No installs it just for them instead. Claude Code adds Git.
- Afterwards: open a **new** terminal window, then run `gh auth login` and `claude` to sign in.
- "command not found" right after installing means the old window is still open; open a new one.
