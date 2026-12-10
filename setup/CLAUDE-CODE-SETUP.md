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

1. "Which project do you want? **The demo** (Harbourline website, sample data, good for trying it out), **a zip file your tech lead sent you**, or **both**?"
2. "Are you a **developer or tech lead** who also wants developer tools installed (Git, GitHub CLI, Node.js, Vercel CLI, Claude Code in the terminal, GitHub Desktop, VS Code)? Most people answer no."

## 2. Show the plan and get a yes

For the Project Brain part, the plan is:

- Create the folder `Documents/Project Brain` (it holds everything; delete it to undo).
- Download the plugin, `project-brain-plugin.zip`, about 165 KB, into that folder.
- Download the demo, `Harbourline-website.zip`, about 35 KB, and unzip it to `Documents/Project Brain/Harbourline-website`.
- Or unzip their tech lead's zip to `Documents/Project Brain/<name of the zip>`.
- Nothing is installed and no settings change.

Add the developer tools plan only if they asked (section 6). Ask: "Shall I go ahead?"

## 3. Download and check

| File | URL |
|---|---|
| Plugin | https://github.com/mikulgohil/claude-project-brain/releases/download/setup/project-brain-plugin.zip |
| Demo project | https://github.com/mikulgohil/claude-project-brain/releases/download/setup/Harbourline-website.zip |

- Mac: `curl -fL -o <file> <url>`, unzip with `unzip -q` (or `ditto -x -k`).
- Windows: `Invoke-WebRequest -UseBasicParsing -Uri <url> -OutFile <file>` (set `[Net.ServicePointManager]::SecurityProtocol='Tls12'` first in Windows PowerShell 5.1); unzip with `Expand-Archive`.
- Find Documents with the system's own lookup, not a guess: on Windows it is often inside OneDrive (`[Environment]::GetFolderPath('MyDocuments')`).

Check, and fix if wrong:

- The plugin zip must stay a zip, with `.claude-plugin/plugin.json` at its **top level**. Do not unzip it in place.
- The project folder must contain `docs/brain.yaml`. If a tech lead's zip unpacks into one extra folder, use that inner folder.

**If the release download fails** (blocked, 404, proxy): download the repo instead, `https://codeload.github.com/mikulgohil/claude-project-brain/zip/refs/heads/main`, then build the plugin zip from `plugins/project-brain` (leave out `evals/` and `.DS_Store`; `plugin.json` at the top level; on Windows write entry names with forward slashes) and copy `demo/harbourline-website` as the demo.
If GitHub is blocked completely, stop and tell them to ask their tech lead for the two files by Teams, Slack or email; when they have them, unzip and check as above.

Write the record, then open the folder for them (Mac: `open "<folder>"`; Windows: `explorer "<folder>"`).

## 4. The clicks only they can do

You cannot click inside the Claude app. Guide these one at a time, waiting for "done" each time.

1. **Add the plugin.** In Claude: **Customize** (newer versions: **Explore**), **Plugins**, **Add**, **Upload plugin**. Choose `Documents/Project Brain/project-brain-plugin.zip`. They should then see **project-brain** in the list.
   If there is no Upload plugin button or it is refused, their company has switched off self-added plugins: write them a short message for their Claude admin, and continue.
2. **Open the project in Cowork.** Click **Cowork**, start a **new project**, choose **Use an existing folder**, pick `Documents/Project Brain/Harbourline-website` (the folder itself, the one containing `docs`), name it "Harbourline website", click **Allow**.
3. **Connect work accounts (optional for the demo).** **Customize**, **Connectors**, then **Connect** on Atlassian, Slack and Microsoft 365 if used; they sign in with their own work accounts.

## 5. Check it works

Ask them to start a new conversation in the Harbourline website Cowork project and send:

| They say | Expect |
|---|---|
| Work on Harbourline website | First line "Working on: Harbourline website (Harbourline)" |
| Why is video autoplay turned off? | Names decision 0019, which replaced 0007 |
| Who is the CEO of Harbourline? | Exactly "Not in the project brain yet." |

No "Working on:" line means the plugin is not on (back to 4.1, then a new conversation).
"I can't find that project" means the wrong folder (back to 4.2).

Developers can also use Project Brain inside Claude Code: tell them to type `/plugin marketplace add mikulgohil/claude-project-brain` and then `/plugin install project-brain@claude-project-brain` themselves (you cannot run slash commands).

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
