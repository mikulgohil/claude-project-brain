# Setting up Project Brain on a computer with nothing installed

For PMs, BAs, QA, designers and delivery managers on a Mac or Windows computer.
You do not need Homebrew, git, the GitHub CLI, Node or a terminal habit.
Follow the parts in order; each part has a plan B and a plan C if plan A does not work.

## The quickest way (start here)

**If your company already installed Project Brain** (you see **hztl-project-brain** on the **Plugins** page, in the left sidebar), there is nothing to download.
Connect GitHub (plus Atlassian and Slack if used) under Plugins, Connectors tab; get read access to the project from your tech lead; then say "Work on <project name>".
The setup page shows this as the 3-step quick setup.
Everything below is for when it is not installed yet.

Open the setup page: https://claude.ai/artifact/YTrJgVzo7C8LRr4167ELPT
It starts with "which computer are you using?" and keeps that choice in a bar at the top, so every instruction matches.

Then either:

- **Let Claude do it (recommended).** In the Claude app click **Code** (Claude Code inside the desktop app, no Terminal), choose the **Documents** folder, and paste:

```text
Set up Project Brain on this computer. Read and follow the instructions at https://raw.githubusercontent.com/mikulgohil/claude-project-brain/main/setup/CLAUDE-CODE-SETUP.md
```

  Claude Code follows [setup/CLAUDE-CODE-SETUP.md](../../setup/CLAUDE-CODE-SETUP.md): it explains its plan, asks before each action, downloads and checks the files, fixes errors itself, installs developer tools only if asked (per user, never with a password), keeps the `What was installed.txt` record, and then guides the three clicks it cannot do (Upload plugin, Project or folder, connectors).
  Claude Code is included in Pro, Max, Team (Standard and Premium seats) and Enterprise per Anthropic's help centre; without a Code tab use one of the two ways below.
- **Follow five click-only steps.** Step 2 has one download button, the plugin (`hztl-project-brain-plugin.zip`). No Terminal, no scripts.
- **Let Claude guide you.** Paste this one line into a new Claude conversation:

```text
Be my Project Brain setup assistant. Read and follow the instructions at https://raw.githubusercontent.com/mikulgohil/claude-project-brain/main/setup/CLAUDE-SETUP.md
```

Claude reads [setup/CLAUDE-SETUP.md](../../setup/CLAUDE-SETUP.md), asks Mac or Windows and your role, and walks you through one step at a time.
If Claude cannot open links, download `project-brain-setup-assistant.md` from the setup release, drag it into Claude and say "follow this file".

The download files live on the `setup` release of this repo: `https://github.com/mikulgohil/claude-project-brain/releases/download/setup/<file>`.
The `setup-assets` workflow rebuilds them with `scripts/build-setup-assets.sh` whenever the plugin or `setup/` changes on main, so the links never change.

The rest of this guide is the reference behind that page: the script-based install, every fallback, developer tools, and the tech lead's side.

Who does what:

| Part | Who | Time |
|---|---|---|
| 0. Why it failed before | Tech lead reads this | 3 min |
| 1. Install Claude | You | 5 min |
| 2. Get the plugin | You (or nothing, if your admin installed it) | 2 min |
| 3. Give Claude the project knowledge | You, with one step from the tech lead | 5 min |
| 4. Connect Jira, Confluence, Slack | You | 3 min |
| 5. Check it works | You | 3 min |

Menus were checked in the Claude desktop app, version 18.57950.2, on 2026-12-10 (see `setup-video/RESEARCH.md`).
The Claude app changes often, so a button may be named slightly differently; look for the nearest match.

---

## 0. Why the GitHub connector "did not take" (for the tech lead)

Claude's GitHub connector can read a **private** repo only when **both** of these are true:

1. The person's own GitHub account can see the repo (they are a collaborator or an organisation member).
2. The **Claude GitHub App** was given access to that repo **by the repo's owner** (or an organisation admin).
   A collaborator cannot grant this for someone else's repo, however they click.

The demo brain, `mikulgohil/project-brain-demo`, is private and owned by a personal account.
So for anyone other than the owner, step 2 is missing, and the connector shows no repo or returns nothing.
Section 3, option 1 lists the exact fix.
Options 2 and 3 avoid the connector entirely.

### "When I fork the repo I can't make it private"

That is a GitHub rule, not a setting you missed: **a fork of a public repo is always public and its visibility cannot be changed.**
`claude-project-brain` is public, so every fork of it is public.

You almost certainly do not need a fork:

| Why you forked | What to do instead |
|---|---|
| To install the plugin | Do not fork. Use part 2 (admin install, or upload the plugin zip). |
| To see a project's knowledge | Do not fork. Use part 3. |
| The admin needs a private company copy to sync as the org marketplace (organisation marketplaces refuse public repos) | **Import** instead of fork, see below. |

**Plan A: GitHub Import (browser only, gives a private copy).**
1. Go to `https://github.com/new/import`.
2. "Your old repository's clone URL": `https://github.com/mikulgohil/claude-project-brain.git`
3. Owner: your company organisation. Name: `claude-project-brain`.
4. Choose **Private**, click **Begin import**, wait for the email.

The copy is independent: it is not linked to the original and can stay private for ever.

**Plan B: "Use this template" (browser only).**
The repo owner first ticks **Settings > General > Template repository**.
Then anyone clicks **Use this template > Create a new repository**, chooses the owner and **Private**.

**Plan C: create an empty private repo and upload.**
Create a new private repo, then on the original click **Code > Download ZIP**, unzip it, and drag the files into **Add file > Upload files** on the new repo.
Slow for many files, but needs nothing but a browser.

A public fork you already made can be deleted under its **Settings > Danger zone > Delete this repository** once the private copy exists.
Check you are on the fork, not the original, before deleting.

---

## 1. Install Claude Desktop

**Plan A: the download page.**
1. Open `https://claude.ai/download` in your browser.
2. Mac: open the downloaded file and drag **Claude** into **Applications**.
   Windows: run the downloaded installer.
3. Open Claude and sign in with your **work** email.
4. Check the switch at the top left shows **Claude** and **Code**, and the left sidebar (in Claude mode) shows **Plugins**.
   If Plugins is missing, your admin has not switched plugins on: ask your Claude admin.

**Plan B: the setup script installs nothing, but it checks for Claude** and opens the download page for you if it is missing (part 2, plan B).

**Plan C: use Claude in the browser** at `https://claude.ai` for asking questions.
Local folders (part 3, options 2 and 3) need the desktop app; the GitHub connector (option 1) works in the browser too.

---

## 2. Get the Project Brain plugin

**Plan A: your admin installed it for everyone.**
If your admin set Project Brain to **Required**, there is nothing to do.
Check: click **Plugins** in the left sidebar and look for **hztl-project-brain**, usually under **From your organization**.

**Plan B0: let Claude do it (no Terminal).**
In the Claude app's **Code** tab, choose the **Documents** folder and paste the one line from "The quickest way" above; Claude Code downloads the plugin, sets up the project folder from a zip if there is one, and guides the remaining clicks.

**Plan B: run the setup script (recommended when plan A is not done yet).**
It downloads the plugin, builds the file Claude needs, and optionally puts a project brain on your computer (part 3).
It installs nothing else and only writes to `Documents/Project Brain`.

Mac:
1. Press **Cmd + Space**, type **Terminal**, press Return.
2. Paste this line and press Return:

```bash
bash -c "$(curl -fsSL https://raw.githubusercontent.com/mikulgohil/claude-project-brain/main/setup/mac/install-project-brain.command)"
```

3. Answer the one question (1, 2 or 3; see part 3).

Windows:
1. Click **Start**, type **PowerShell**, click **Windows PowerShell**.
2. Paste this line and press Enter:

```powershell
[Net.ServicePointManager]::SecurityProtocol='Tls12'; iex (irm 'https://raw.githubusercontent.com/mikulgohil/claude-project-brain/main/setup/windows/install-project-brain.ps1')
```

3. Answer the one question.

If pasting a command is not possible, your tech lead can send you the `setup` folder instead:
Mac users double-click `setup/mac/install-project-brain.command`; Windows users double-click `setup/windows/Install Project Brain.bat`.
The first time, the computer warns you about a downloaded file; see "Troubleshooting" for the two clicks that allow it.

Then upload the plugin:
1. In Claude, set the switch at the top left to **Claude**.
2. Click **Plugins** in the left sidebar.
3. Click **Add** (dark button, top right), then **Upload plugin**.
4. Choose `Documents/Project Brain/hztl-project-brain-plugin.zip`.

**Plan C: the tech lead sends you the plugin zip.**
The tech lead runs the script once and sends `hztl-project-brain-plugin.zip` by Teams, Slack or email.
You upload it as in plan B.

To update the plugin later, run the script again and upload the new zip.

---

## 3. Give Claude the project knowledge

Pick one option per project.
They can be mixed: one project through the connector, another as a folder.

| | Option 1: GitHub connector | Option 2: GitHub Desktop folder | Option 3: zip folder |
|---|---|---|---|
| You need a GitHub account | Yes | Yes | No |
| Tech lead must | Grant access (2 steps below) | Give you repo access | Send a zip |
| Stays up to date | Automatically | One click ("Pull") | Ask for a new zip |
| Works in the browser | Yes | No, desktop app | No, desktop app |
| Best for | Normal use, once your admin set it up | When the connector will not connect | Trying it out, or no GitHub at all |

### Option 1: GitHub connector

**Tech lead (repo owner) first, both steps:**
1. Give the person access to the repo.
   Organisation repo: add them to a team with **Read**.
   Personal repo: **Settings > Collaborators > Add people** (personal repos have no read-only role; collaborators can also push).
2. Give the Claude app access to the repo.
   Personal repo: `https://github.com/settings/installations` > **Claude** > **Configure** > **Repository access** > add the repo > **Save**.
   Organisation repo: an organisation owner does the same under **Organisation settings > GitHub Apps**, and approves the Claude app if third-party access is restricted.

**Then you:**
1. In Claude: **Plugins** (left sidebar) **> Connectors** tab, search for **GitHub**, click **Connect**. If it is not listed, look under **+** in the message box (where GitHub lives here was not confirmed on 2026-12-10).
2. Sign in to GitHub with the account the tech lead gave access to, and click **Authorize**.
3. If your company uses GitHub single sign-on: go to `https://github.com/settings/applications`, open **Claude**, and click **Grant** next to your company organisation.
4. Start a new conversation and say "Work on <project name>", using the name your tech lead gave you.

If it says it cannot read the repo, go through "Connector still does not work" under Troubleshooting, then switch to option 2 or 3.

### Option 2: GitHub Desktop and a local folder (no command line)

GitHub Desktop is GitHub's own free app with buttons instead of commands; it brings its own git, so nothing else gets installed.

1. Download it from `https://desktop.github.com` and install it.
2. Open it and choose **Sign in to GitHub.com**; sign in in the browser.
3. **File > Clone repository**, pick the project repo from the list.
4. **Local path**: choose `Documents/Project Brain` (create the folder if needed), click **Clone**.
5. In Claude, click **New**; under the message box click **Project or folder > Add folder**, pick the cloned folder, and allow access when asked.
6. Say "Work on <project name>".

To update: open GitHub Desktop, click **Fetch origin**, then **Pull origin** if it appears.
Do it at the start of each week, or before anything important.

Do not change files in this folder yourself.
Captures still go to the Jira brain inbox for the tech lead to approve, exactly as with the connector.

### Option 3: a zip folder (no GitHub at all)

1. The tech lead opens the project repo on github.com, clicks **Code > Download ZIP**, and sends you the zip.
   Rename it to the project name first, for example `Acme website.zip`, so the folder gets a clear name.
2. Run the setup script; when it asks how your tech lead shares the project, type **1** (a zip file), then drag the zip into the window and press Return.
   Without the script: double-click the zip to unpack it and move the folder into `Documents/Project Brain`.
3. In Claude, click **New**; under the message box click **Project or folder > Add folder**, and pick that folder.
4. Say "Work on <project name>".

This is a snapshot: it does not update itself.
Ask for a new zip when the project moves on; running the script again keeps your old copy with a date in its name.

---

## 4. Connect Jira, Confluence and Slack

These are optional for reading the brain, but needed for live status, captures and publishing.

1. In Claude: **Plugins** (left sidebar) **> Connectors** tab.
2. Click **Connect** on **Atlassian** (Jira and Confluence), **Slack**, and **Microsoft 365** if your team uses Teams or Outlook.
3. Sign in with your own work account each time.

You only ever see what your own account can see.
If a connector is not in the list, your Claude admin has not enabled it yet.

---

## 5. Check it works

| Say | Expect |
|---|---|
| "Work on <project name>" | First line "Working on:" with the project and client, then a short summary |
| "What are the open risks?" | A list that names its sources, such as `delivery/raid-log.md` |
| "What is our plan for the year 2040?" | "Not in the project brain yet." |

If all three behave like this, you are set up.
Then read [QUICKSTART.md](../../QUICKSTART.md) for everyday use.

---

## Developer tools (optional)

Project Brain needs none of these; they are for developers and tech leads on a new laptop.
The setup script asks "What do you want to set up?": 1 Project Brain only, 2 Project Brain and developer tools, 3 developer tools only.
It then shows a menu, skips anything already installed, and prints a summary with versions.

| Tool | For | Mac route | Windows route |
|---|---|---|---|
| Git | Any GitHub work | Homebrew, else Apple's command line tools (a dialog, 1 to 2 GB) | winget `Git.Git`, else per-user PortableGit |
| GitHub CLI (gh) | Pull requests and issues | Homebrew, else per-user zip in `~/.local/bin` | winget `GitHub.cli`, else per-user zip |
| Node.js LTS | JavaScript tools, the brain checker | Official LTS tarball in `~/.local/node`, always | winget `OpenJS.NodeJS.LTS`, else per-user zip |
| Vercel CLI | Deploying to Vercel | `npm install -g vercel` (adds Node.js) | same |
| Claude Code | Claude in the terminal | Anthropic's `install.sh` | Anthropic's `install.ps1`, in its own process because it calls exit (adds Git) |
| GitHub Desktop | GitHub with buttons | Homebrew cask, else app zip into Applications | winget user scope, else official installer |
| VS Code | Editor | Homebrew cask, else app zip into Applications | winget user scope, else user installer |

Nothing is installed without a yes: after the menu, the script prints a plan per tool (what it is, source, location and size, any password or admin prompt, how to remove it) and waits for `y`.
Before a password or admin prompt it says why the prompt is coming and what to click.
Everything installed or changed (including PATH edits) is appended to `Documents/Project Brain/What was installed.txt` with undo steps; a failed install is recorded with its cleanup step.
The Project Brain part also explains itself (download size, folder, installs no apps) and waits for Return.
Homebrew is offered only when the account is an admin, and only with a yes; `PB_NO_HOMEBREW=1` turns it off.
Without admin rights every tool except Git on Mac installs per user, and `~/.zprofile` gets one PATH line.
On Windows a declined or failed admin prompt falls back to the per-user install, added to the user PATH.

Tools only:

```bash
bash -c "$(curl -fsSL https://raw.githubusercontent.com/mikulgohil/claude-project-brain/main/setup/mac/install-project-brain.command)" hztl-project-brain --tools
```

```powershell
$env:PB_TOOLS='1'; [Net.ServicePointManager]::SecurityProtocol='Tls12'; iex (irm 'https://raw.githubusercontent.com/mikulgohil/claude-project-brain/main/setup/windows/install-project-brain.ps1')
```

Afterwards open a new terminal window and run `gh auth login` and `claude`.
"Let Claude do it" cannot install tools, because Claude's workspace runs in the cloud, not on the laptop.

## Troubleshooting

| Problem | Fix |
|---|---|
| Mac: "cannot be opened because Apple cannot check it" when double-clicking the `.command` file | Click **Done**, open **System Settings > Privacy & Security**, scroll down, click **Open Anyway** next to the file, then confirm. Or use the Terminal paste line in part 2 instead, which avoids this warning. |
| Mac: "permission denied" when double-clicking | The file lost its permission in email. Use the Terminal paste line in part 2. |
| Windows: "Windows protected your PC" | Click **More info**, then **Run anyway**. |
| Windows: "running scripts is disabled on this system" | Use the `.bat` file or the paste line in part 2: both allow the script for this one run only. |
| "Could not download from GitHub" | Check the internet connection. Some company networks or VPNs block GitHub downloads: try off the VPN, or ask the tech lead for the plugin zip and the brain zip (part 2 plan C, part 3 option 3). |
| No **Upload plugin** button, or the upload is refused | Your organisation turned off personal plugins. Ask your Claude admin to install Project Brain for you (part 2, plan A). |
| No **Plugins** in the sidebar | The top-left switch is on Code, or plugins are not enabled for your plan or organisation. Ask your Claude admin. Use claude.ai with option 1 meanwhile. |
| No **Add folder** under **Project or folder** | Update the Claude app (Claude menu > Check for updates), then try again. |
| Claude says "I can't find that project" | Use the exact project name from the tech lead, or the folder may be missing `docs/brain.yaml`: ask for a fresh zip. |
| Connector still does not work | Check in this order: you signed in to the GitHub account that has access; the tech lead did both owner steps in option 1; you clicked **Grant** for single sign-on; disconnect and reconnect GitHub in Connectors. Still failing: use option 2 or 3 today and send the tech lead a screenshot. |
| Documents is in OneDrive (Windows) | That is fine; the script follows it. Pick the same folder under Project or folder. |
| The answer looks old (options 2 and 3) | Option 2: **Fetch origin**, then **Pull origin** in GitHub Desktop. Option 3: ask for a new zip and run the script again. |

## What the setup scripts do, exactly

For anyone who wants to check before running them: [`setup/mac/install-project-brain.command`](../../setup/mac/install-project-brain.command) and [`setup/windows/install-project-brain.ps1`](../../setup/windows/install-project-brain.ps1).

1. Check the Claude app is installed; if not, open the download page and wait.
2. Download this repo as a zip from GitHub (no git needed).
3. Package `plugins/hztl-project-brain` (without its test suite) as `Documents/Project Brain/hztl-project-brain-plugin.zip`.
4. Optionally unpack a project zip from your tech lead into `Documents/Project Brain/<name>`.
   A folder that already exists is renamed with the date, never deleted.
5. Write `START HERE.txt` with the next steps, open the folder, and open Claude.

With option 1 (Project Brain only) they need no admin rights, install no software, and change no system settings; developer tools are installed only when picked from the menu.
To move the download to the company GitHub organisation, change `REPO` at the top of both scripts.
