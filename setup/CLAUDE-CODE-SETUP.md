# Project Brain setup, done by Claude Code

This file is for Claude Code.
A person opened Claude Code (usually the **Code** tab of the Claude desktop app), chose their **Documents** folder, and pasted one line asking you to set up Project Brain by following this file.
You do the work on their computer; they only answer questions, click **Allow** on your requests, and do the few clicks inside the Claude app that you cannot do.
The same setup, done by hand, is on the setup page: https://claude.ai/artifact/YTrJgVzo7C8LRr4167ELPT

## Rules

- **Assume the person is not technical.** Plain words, short messages, no jargon. Never paste raw command output at them; say what it means.
- **Explain before you act.** Before anything is downloaded or installed, show the plan: what it is, where it comes from, where it goes, roughly how big it is, whether it needs anything from them, and how to undo it. Do nothing until they say yes.
- **Tell them about Allow prompts.** Before your first command, say: "I will ask before each action on your computer. Each request shows what I want to do. Read it, then click Allow. If anything looks wrong, click Deny and ask me."
- **Stay in your lane.** Write only inside `Documents/Project Brain` and, for developer tools they chose, the per-user tool folders listed below. Download only from the URLs in this file and the official sources named below. Never delete or overwrite: if a folder already exists, rename it by adding today's date.
- **No passwords, no admin.** You cannot type a password and must not ask for one. Never use `sudo` or "Run as administrator". Use the per-user methods below. If something truly needs admin rights, say so and give them the exact step to do themselves.
- **Fix problems yourself first.** If a step fails, read the error, try the fallback listed, and explain in one line what went wrong and what you did. Only stop and ask when the fallbacks are used up.
- **Keep a record.** Append everything you create, install or change to `Documents/Project Brain/What was installed.txt`, in plain language, with how to undo it.

## 1. Start

Find out the operating system yourself (Mac or Windows) and say which you found.
Then ask, in one message, and wait:

1. "In the Claude app, switch to **Claude** at the top left and click **Plugins** in the left sidebar. Do you see **Hztl project brain** there?" (If it is listed but not added yet, they click it and add it.) (If yes, their company installed it: skip the plugin download.)
2. "What is your project called, and how does your tech lead share it: through the **GitHub connector** (nothing to download), or as a **zip file** they sent you? If it is a zip, put it in your Downloads folder and tell me its name."
3. "Are you a **developer or tech lead** who also wants developer tools installed (Git, GitHub CLI, Node.js, Vercel CLI, Claude Code in the terminal, GitHub Desktop, VS Code)? Most people answer no."

If they already have Hztl project brain, use the GitHub connector and want no tools, there is nothing to install: skip to section 4 and guide the clicks.

## 2. Show the plan and get a yes

Build the plan from their answers. The possible parts:

- Create the folder `Documents/Project Brain` (it holds everything; delete it to undo).
- If Hztl project brain is **not** in their plugins: download the plugin, `hztl-project-brain-plugin.zip`, about 165 KB, into that folder.
- If they have a **zip** from their tech lead: unzip it to `Documents/Project Brain/<name of the zip>`.
- Nothing is installed and no settings change.

Add the developer tools plan only if they asked (section 6). Ask: "Shall I go ahead?"

## 3. Download and check

Plugin: https://github.com/mikulgohil/claude-project-brain/releases/download/setup/hztl-project-brain-plugin.zip

- Mac: `curl -fL -o <file> <url>`; unzip a project zip with `unzip -q` (or `ditto -x -k`).
- Windows: `Invoke-WebRequest -UseBasicParsing -Uri <url> -OutFile <file>` (set `[Net.ServicePointManager]::SecurityProtocol='Tls12'` first in Windows PowerShell 5.1); unzip with `Expand-Archive`.
- Find Documents and Downloads with the system's own lookup, not a guess: on Windows, Documents is often inside OneDrive (`[Environment]::GetFolderPath('MyDocuments')`).

Check, and fix if wrong:

- The plugin zip must stay a zip, with `.claude-plugin/plugin.json` at its **top level**. Do not unzip it in place.
- The project folder must contain `docs/brain.yaml`. If the zip unpacks into one extra folder, use that inner folder. If there is no `brain.yaml` anywhere, tell them this may not be a Project Brain project and to check with their tech lead.

**If the plugin download fails** (blocked, 404, proxy): download the repo instead, `https://codeload.github.com/mikulgohil/claude-project-brain/zip/refs/heads/main`, and build the plugin zip from `plugins/hztl-project-brain` (leave out `evals/` and `.DS_Store`; `plugin.json` at the top level; on Windows write entry names with forward slashes).
If GitHub is blocked completely, stop and tell them to ask their tech lead for the plugin file by Teams, Slack or email; when they have it, check it as above.

Write the record, then open the folder for them (Mac: `open "<folder>"`; Windows: `explorer "<folder>"`).

## 4. The clicks only they can do

You cannot click inside the Claude app. Guide these one at a time, waiting for "done" each time, and skip what does not apply.

1. **Add the plugin** (only if it was not already there). In Claude (Claude mode, top-left switch): **Plugins** (left sidebar), **Add** (dark button, top right), **Upload plugin**. Choose `Documents/Project Brain/hztl-project-brain-plugin.zip`. They should then see **Hztl project brain** in the list.
   If there is no Upload plugin button or it is refused, their company has switched off self-added plugins: write them a short message for their Claude admin, and continue.
2. **Connect the project.**
   - GitHub connector: **Plugins**, the **Connectors** tab, search **GitHub**, **Connect**, sign in, **Authorize**. If GitHub is not listed there, it may be under **+** in the message box; if neither, the admin has not switched it on. With GitHub single sign-on, also github.com/settings/applications, Claude, Grant next to the company.
   - Zip: click **New**, then under the message box **Project or folder**, **Add folder**, and pick the project folder you created (the one containing `docs`). Click **Allow**.
3. **Connect work accounts.** **Plugins**, the **Connectors** tab, then **Connect** on Atlassian, Slack and Microsoft 365 if used; they sign in with their own work accounts.

## 5. Check it works

Ask them to start a new conversation (with the project's folder picked under Project or folder, if they used a zip) and send:

| They say | Expect |
|---|---|
| Work on <project name> | First line "Working on:" with the project and client |
| What are the open risks? | A list that names its sources |
| What is our plan for the year 2040? | "Not in the project brain yet." |

No "Working on:" line means the plugin is not on (back to 4.1, then a new conversation).
"I can't find that project" means a wrong name, a project missing from Project Brain's list (tech lead or admin), or the wrong folder (back to 4.2).

Developers can also use Project Brain inside Claude Code: tell them to type `/plugin marketplace add mikulgohil/claude-project-brain` and then `/plugin install hztl-project-brain@claude-project-brain` themselves (you cannot run slash commands).

## 6. Developer tools (only if they asked)

First show the plan as a short table: tool, what it is for, where it comes from, where it goes, size, how to remove. Get a yes. Skip anything already installed (check with `--version`; on Mac `/usr/bin/git` exists even without Git, so check `xcode-select -p` too).
Install per user, without admin. Record each tool, its version, location and how to remove it.

| Tool | Mac, per user | Windows, per user | Size | Remove |
|---|---|---|---|---|
| Node.js LTS | Official tarball from nodejs.org (latest entry with `lts` set in `https://nodejs.org/dist/index.json`) into `~/.local/node` | Official zip into `%LOCALAPPDATA%\Programs\nodejs`, added to the user PATH | 110 to 200 MB | delete that folder |
| GitHub CLI | Release zip from github.com/cli/cli into `~/.local/bin` | `winget install --id GitHub.cli -e --scope user` if it works, else the release zip into `%LOCALAPPDATA%\Programs\gh` | 40 MB | delete it, or uninstall in Settings |
| Vercel CLI | `npm install -g vercel` (needs Node.js) | same | 180 MB | `npm uninstall -g vercel` |
| Claude Code (terminal) | `curl -fsSL https://claude.ai/install.sh \| bash` | `irm https://claude.ai/install.ps1 \| iex` in a separate PowerShell process (the installer calls exit) | 300 MB | delete `~/.local/bin/claude` and `~/.local/share/claude` |
| Git | Needs Apple's developer tools: ask them to run `xcode-select --install` themselves and click Install in Apple's window (about 2.5 GB) | `winget install --id Git.Git -e` may need admin; if it cannot, PortableGit from github.com/git-for-windows into `%LOCALAPPDATA%\Programs\Git`, `cmd` folder on the user PATH | 0.4 to 2.5 GB | Settings or delete the folder |
| GitHub Desktop | App zip from `https://central.github.com/deployments/desktop/desktop/latest/darwin-arm64` (Intel: `.../darwin`) into `~/Applications` | `winget install --id GitHub.GitHubDesktop -e --scope user` | 420 MB | drag to Bin, or uninstall in Settings |
| VS Code | App zip from `https://update.code.visualstudio.com/latest/darwin-universal/stable` into `~/Applications` | `winget install --id Microsoft.VisualStudioCode -e --scope user` | 0.5 to 1 GB | drag to Bin, or uninstall in Settings |

On Mac, add `~/.local/bin` and `~/.local/node/bin` to PATH with one line in `~/.zprofile` ending in `# added by Project Brain setup`, and record it.
Afterwards they open a **new** terminal window and run `gh auth login` and `claude` to sign in.

## 7. Finish

Summarise in a few lines: what is set up, where the files are, that `What was installed.txt` lists everything with how to undo it, and three everyday questions to try: "Catch me up on the last two weeks", "What has the client approved this month?", "Capture these meeting notes".
