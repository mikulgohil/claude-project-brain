#!/bin/bash
# Project Brain installer for Mac.
# Guide: docs/guides/non-technical-setup.md
#
# First it asks what to set up:
#   1  Project Brain only (most people): needs nothing installed, installs nothing,
#      writes only Documents/Project Brain.
#   2  Project Brain and developer tools
#   3  Developer tools only
# Developer tools are a menu; the person picks what they want:
#   Git, GitHub CLI, Node.js LTS, Vercel CLI, Claude Code, GitHub Desktop, VS Code.
# With admin rights, Homebrew is used where it helps (asked first, needs the Mac password).
# Without admin rights, every tool except Git is installed for this user only, in
# ~/.local and ~/Applications, and ~/.zprofile gets one PATH line.
# A Project Brain folder that is replaced is renamed with a date, never deleted.
#
# Run it either way:
#   1. Double-click this file (if macOS blocks it, see the guide).
#   2. Paste into Terminal:
#      bash -c "$(curl -fsSL https://raw.githubusercontent.com/mikulgohil/claude-project-brain/main/setup/mac/install-project-brain.command)"
#      Developer tools only: add   project-brain --tools   after the closing quote.
#
# Environment: PB_NO_HOMEBREW=1 never uses or installs Homebrew.
# Bash 3.2 compatible (the version macOS ships).

set -u

# Change these two lines when the plugin repo moves to the company GitHub organisation.
REPO="mikulgohil/claude-project-brain"
BRANCH="main"

BRAIN_HOME="$HOME/Documents/Project Brain"
PLUGIN_ZIP="$BRAIN_HOME/project-brain-plugin.zip"
RECORD="$BRAIN_HOME/What was installed.txt"   # plain-language log of every change, with how to undo it
LOCAL_BIN="$HOME/.local/bin"
NODE_HOME="$HOME/.local/node"
ARCH="$(uname -m)"   # arm64 or x86_64
WORK="$(mktemp -d -t project-brain)"
trap 'rm -rf "$WORK"' EXIT

ask() { # ask "question" -> answer in REPLY, read from the keyboard even when piped
  printf '%s ' "$1"
  read -r REPLY </dev/tty || REPLY=""
}

finish() {
  printf '\nPress Return to close this window.'
  read -r _ </dev/tty || true
}

fail() {
  printf '\n\033[31mProblem:\033[0m %s\n' "$1"
  printf 'Nothing else on your computer was changed.\n'
  printf 'Take a screenshot of this window and send it to your tech lead.\n'
  finish
  exit 1
}

step() { printf '\n\033[1m%s\033[0m\n' "$1"; }
say() { printf '%s\n' "$@"; }
record() { mkdir -p "$BRAIN_HOME" && printf '%s\n' "$@" >> "$RECORD"; }
record_header() { record "" "=== $(date '+%Y-%m-%d %H:%M') : $1 ==="; }
have() { command -v "$1" >/dev/null 2>&1; }
claude_app() { [ -d "/Applications/Claude.app" ] || [ -d "$HOME/Applications/Claude.app" ]; }

# Moves an existing folder aside with a timestamp, so nothing is ever lost.
move_aside() {
  if [ -e "$1" ]; then
    local old
    old="$1 (old $(date +%Y-%m-%d-%H%M%S))"
    mv "$1" "$old" || fail "Could not rename the old folder $1. Close any window showing it and try again."
    printf 'Kept your previous copy as: %s\n' "$old"
  fi
}

# A zip from the tech lead may hold one top-level folder or loose files; return the brain folder.
brain_root_in() {
  local dir="$1" entries
  entries=$(find "$dir" -mindepth 1 -maxdepth 1 ! -name '__MACOSX' ! -name '.DS_Store')
  if [ "$(printf '%s\n' "$entries" | grep -c .)" = "1" ] && [ -d "$entries" ]; then
    printf '%s' "$entries"
  else
    printf '%s' "$dir"
  fi
}

# ---------------------------------------------------------------------------
# Project Brain
# ---------------------------------------------------------------------------
setup_brain() {
  step "What this part does"
  say "  - Downloads Project Brain from GitHub (github.com/$REPO), about 1.5 MB." \
      "  - Creates the folder: $BRAIN_HOME" \
      "    and puts the plugin file there, plus a project folder if you choose one." \
      "  - Installs no apps, asks for no password, and changes no settings." \
      "  - To remove it later: drag the Project Brain folder in Documents to the Bin."
  ask "Press Return to continue, or type n and press Return to stop:"
  case "$REPLY" in n|N|no|No) say "Stopped. Nothing was changed."; return 1 ;; esac

  step "Checking the Claude desktop app"
  if claude_app; then
    printf 'Claude is installed.\n'
  else
    printf 'Claude is not installed yet. Opening the download page in your browser.\n'
    printf 'Download Claude for Mac, open the downloaded file, and drag Claude into Applications.\n'
    open "https://claude.ai/download"
    ask "When Claude is installed, press Return to continue."
    claude_app || printf 'Claude still is not in Applications. Setup will continue; install it before step A of the next steps.\n'
  fi

  step "Downloading Project Brain"
  mkdir -p "$BRAIN_HOME" || fail "Could not create $BRAIN_HOME."
  curl -fsSL --retry 3 -o "$WORK/repo.zip" "https://codeload.github.com/$REPO/zip/refs/heads/$BRANCH" \
    || fail "Could not download from GitHub. Check your internet connection, or a company network may block GitHub downloads (use the files-from-your-tech-lead way in the guide)."
  unzip -q "$WORK/repo.zip" -d "$WORK/repo" || fail "The download was damaged. Run the setup again."
  SRC="$(find "$WORK/repo" -mindepth 1 -maxdepth 1 -type d | head -1)"
  [ -f "$SRC/plugins/project-brain/.claude-plugin/plugin.json" ] || fail "The download did not contain the plugin."

  step "Preparing the plugin file"
  local stage="$WORK/stage" version
  cp -R "$SRC/plugins/project-brain" "$stage" || fail "Could not copy the plugin files."
  rm -rf "$stage/evals"                      # test suite, not needed to use the plugin
  find "$stage" -name '.DS_Store' -delete
  rm -f "$PLUGIN_ZIP"
  ( cd "$stage" && zip -qrX "$PLUGIN_ZIP" . ) 2>/dev/null \
    || ditto -c -k --norsrc "$stage" "$PLUGIN_ZIP" \
    || fail "Could not create the plugin zip."
  version=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$SRC/plugins/project-brain/.claude-plugin/plugin.json")
  printf 'Plugin file ready (version %s): %s\n' "$version" "$PLUGIN_ZIP"
  record_header "Project Brain files"
  record "- Plugin file (version $version): $PLUGIN_ZIP" \
         "  What it is: the Project Brain add-on, ready to upload in Claude (Customize, Plugins, Add, Upload plugin)." \
         "  To remove: delete the file. To remove the plugin from Claude: Customize, Plugins, project-brain, Remove."

  step "Which project brain do you want on this computer?"
  printf '  1  The demo project (Harbourline website, sample data, good for trying it out)\n'
  printf '  2  A brain zip file my tech lead sent me\n'
  printf '  3  None, I use the GitHub connector\n'
  ask "Type 1, 2 or 3 and press Return:"
  local brain_dir="" zip_path root name
  case "$REPLY" in
    1)
      brain_dir="$BRAIN_HOME/Harbourline website"
      move_aside "$brain_dir"
      cp -R "$SRC/demo/harbourline-website" "$brain_dir" || fail "Could not copy the demo brain."
      ;;
    2)
      printf 'Drag the zip file from Finder into this window, then press Return.\n'
      ask ">"
      # Terminal escapes spaces when a file is dropped; also strip quotes and trailing spaces.
      zip_path=$(printf '%s' "$REPLY" | sed -e 's/\\ / /g' -e "s/^['\"]//" -e "s/['\"] *\$//" -e 's/ *$//')
      [ -f "$zip_path" ] || fail "Could not find the file: $zip_path"
      unzip -q "$zip_path" -d "$WORK/brain" || fail "That file is not a zip, or it is damaged."
      root="$(brain_root_in "$WORK/brain")"
      name="$(basename "$zip_path" .zip)"
      brain_dir="$BRAIN_HOME/$name"
      move_aside "$brain_dir"
      cp -R "$root" "$brain_dir" || fail "Could not copy the brain folder."
      rm -rf "$brain_dir/__MACOSX"
      ;;
    *)
      printf 'Skipped. You will use the GitHub connector.\n'
      ;;
  esac

  [ -n "$brain_dir" ] && record "- Project folder: $brain_dir" \
    "  What it is: a copy of the project's shared notes, for Claude to read in Cowork." \
    "  To remove: drag the folder to the Bin."
  if [ -n "$brain_dir" ] && [ -z "$(find "$brain_dir" -maxdepth 4 -name brain.yaml -print -quit)" ]; then
    printf '\033[33mWarning:\033[0m this folder has no brain.yaml, so it may not be a project brain. Check with your tech lead.\n'
  fi

  cat > "$BRAIN_HOME/START HERE.txt" <<EOF
Project Brain: what to do next
==============================

A. Add the plugin to Claude (once, and again after each update)
   1. Open Claude and click Cowork.
   2. In the left sidebar click Customize (newer versions: Explore), then Plugins.
   3. Click Add, then Upload plugin.
   4. Choose this file: $PLUGIN_ZIP

B. Open the project in Cowork
   1. In Cowork, create a new project and choose "Use an existing folder".
   2. Pick the project's own folder inside: $BRAIN_HOME
   3. Allow Claude to use the folder when asked.

C. Connect your work accounts (once)
   Customize (or Settings) > Connectors > Connect: Atlassian (Jira and Confluence), Slack, Microsoft 365.

D. Say: "Work on <project name>"
   The demo project is called "Harbourline website".

To update later, run the setup again. Your old folder is kept with a date in its name.
Full guide: https://github.com/$REPO/blob/$BRANCH/docs/guides/non-technical-setup.md
EOF
  BRAIN_DONE=1
}

# ---------------------------------------------------------------------------
# Developer tools
# ---------------------------------------------------------------------------
TOOL_KEYS="git gh node vercel claude desktop vscode"
tool_label() {
  case "$1" in
    git) echo "Git" ;; gh) echo "GitHub CLI (gh)" ;; node) echo "Node.js LTS" ;; vercel) echo "Vercel CLI" ;;
    claude) echo "Claude Code" ;; desktop) echo "GitHub Desktop" ;; vscode) echo "VS Code" ;;
  esac
}
tool_why() {
  case "$1" in
    git) echo "version control, needed for any GitHub work" ;;
    gh) echo "GitHub from the terminal: pull requests, issues" ;;
    node) echo "runs JavaScript tools and the brain checker" ;;
    vercel) echo "deploy websites to Vercel (adds Node.js)" ;;
    claude) echo "Claude in the terminal, for developers and tech leads" ;;
    desktop) echo "GitHub with buttons instead of commands" ;;
    vscode) echo "code and text editor" ;;
  esac
}
# Plain-language facts shown BEFORE anything is installed, and written to the record afterwards.
# Sizes are measured on disk after installing; they vary a little by version.
tool_from() {
  case "$1" in
    git) [ "$BREW_STATE" = yes ] && echo "Homebrew (brew.sh)" || echo "Apple (its free command line developer tools)" ;;
    gh) [ "$BREW_STATE" = yes ] && echo "Homebrew (brew.sh)" || echo "GitHub's official release (github.com/cli/cli)" ;;
    node) echo "nodejs.org, the official Long Term Support build" ;;
    vercel) echo "npm, the official Node.js package registry (package: vercel)" ;;
    claude) echo "Anthropic's official installer (claude.ai/install.sh)" ;;
    desktop) [ "$BREW_STATE" = yes ] && echo "Homebrew (brew.sh)" || echo "GitHub (desktop.github.com)" ;;
    vscode) [ "$BREW_STATE" = yes ] && echo "Homebrew (brew.sh)" || echo "Microsoft (code.visualstudio.com)" ;;
  esac
}
tool_where() {
  case "$1" in
    git) [ "$BREW_STATE" = yes ] && echo "$(brew --prefix 2>/dev/null || echo /opt/homebrew), about 60 MB" || echo "/Library/Developer/CommandLineTools, about 2.5 GB, 5 to 20 minutes" ;;
    gh) [ "$BREW_STATE" = yes ] && echo "Homebrew's folder, about 40 MB" || echo "$LOCAL_BIN/gh, about 40 MB" ;;
    node) echo "$NODE_HOME, about 200 MB" ;;
    vercel) echo "inside the Node.js folder, about 180 MB" ;;
    claude) echo "$HOME/.local/bin/claude and $HOME/.local/share/claude, about 300 MB" ;;
    desktop) echo "Applications, about 420 MB" ;;
    vscode) echo "Applications, about 1 GB" ;;
  esac
}
tool_asks() {
  case "$1" in
    git) [ "$BREW_STATE" = yes ] && echo "nothing" || echo "Apple shows a window: click Install, then Agree" ;;
    *) echo "nothing" ;;
  esac
}
tool_remove() {
  case "$1" in
    git) [ "$BREW_STATE" = yes ] && echo "brew uninstall git" || echo "in Terminal: sudo rm -rf /Library/Developer/CommandLineTools (asks for your password)" ;;
    gh) [ "$BREW_STATE" = yes ] && echo "brew uninstall gh" || echo "delete the file $LOCAL_BIN/gh" ;;
    node) echo "delete the folder $NODE_HOME" ;;
    vercel) echo "in Terminal: npm uninstall -g vercel" ;;
    claude) echo "delete $HOME/.local/bin/claude and the folder $HOME/.local/share/claude" ;;
    desktop) [ "$BREW_STATE" = yes ] && echo "brew uninstall --cask github" || echo "drag GitHub Desktop from Applications to the Bin" ;;
    vscode) [ "$BREW_STATE" = yes ] && echo "brew uninstall --cask visual-studio-code" || echo "drag Visual Studio Code from Applications to the Bin" ;;
  esac
}

git_ready() { have brew && brew list git >/dev/null 2>&1 && return 0; xcode-select -p >/dev/null 2>&1 && /usr/bin/git --version >/dev/null 2>&1; }
installed() {
  case "$1" in
    git) git_ready ;;   # /usr/bin/git exists on every Mac but only works once Apple's tools are installed
    desktop) [ -d "/Applications/GitHub Desktop.app" ] || [ -d "$HOME/Applications/GitHub Desktop.app" ] ;;
    vscode) [ -d "/Applications/Visual Studio Code.app" ] || [ -d "$HOME/Applications/Visual Studio Code.app" ] ;;
    *) have "$1" ;;
  esac
}
version_of() {
  case "$1" in
    git) git --version 2>/dev/null ;; gh) gh --version 2>/dev/null | head -1 ;; node) echo "node $(node --version 2>/dev/null)" ;;
    vercel) vercel --version 2>/dev/null | tail -1 ;; claude) claude --version 2>/dev/null | head -1 ;;
    desktop|vscode) echo "app installed" ;;
  esac
}

add_local_path() {
  mkdir -p "$LOCAL_BIN"
  local rc="$HOME/.zprofile"
  if ! grep -qs 'added by Project Brain setup' "$rc"; then
    printf '\n%s\n' 'export PATH="$HOME/.local/bin:$HOME/.local/node/bin:$PATH" # added by Project Brain setup' >> "$rc"
    record "- Added one line to $rc so new Terminal windows find tools in ~/.local." \
           "  To undo: open that file and delete the line ending in 'added by Project Brain setup'."
  fi
  case ":$PATH:" in *":$LOCAL_BIN:"*) ;; *) export PATH="$LOCAL_BIN:$NODE_HOME/bin:$PATH" ;; esac
}

is_admin() { dseditgroup -o checkmember -m "$USER" admin >/dev/null 2>&1; }

BREW_STATE=""   # "", yes, no: decided once, on first need
use_brew() {
  [ -n "$BREW_STATE" ] && { [ "$BREW_STATE" = yes ]; return; }
  BREW_STATE=no
  [ -n "${PB_NO_HOMEBREW:-}" ] && return 1
  local b
  for b in /opt/homebrew/bin/brew /usr/local/bin/brew; do
    if [ -x "$b" ]; then eval "$("$b" shellenv)"; BREW_STATE=yes; return 0; fi
  done
  if ! is_admin; then
    printf 'This account has no admin rights, so Homebrew cannot be installed. Using per-user installs instead.\n'
    return 1
  fi
  step "About Homebrew (you choose)"
  say "Homebrew is a free, widely used installer for developer tools on Mac (brew.sh)." \
      "It makes later updates easy (brew upgrade). Without it, the tools still install, just for you." \
      "  - Goes into: /opt/homebrew (Apple chips) or /usr/local (Intel), about 500 MB." \
      "  - It may first install Apple's command line developer tools (about 2.5 GB, 5 to 20 minutes)." \
      "  - It asks for your Mac login password once, because it creates that folder for all users." \
      "    When you type the password NOTHING appears on screen. That is normal: type it and press Return." \
      "  - To remove it later: see 'Uninstall Homebrew' on brew.sh."
  ask "Install Homebrew? Type y and press Return for yes, or just press Return to skip it:"
  case "$REPLY" in y|Y|yes|Yes) ;; *) say "Skipping Homebrew. Tools will be installed just for you."; return 1 ;; esac
  say "" "Starting Homebrew's own installer. It will explain what it does and ask for your password."
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)" </dev/tty || { printf 'Homebrew did not install. Using per-user installs instead.\n'; return 1; }
  for b in /opt/homebrew/bin/brew /usr/local/bin/brew; do
    if [ -x "$b" ]; then
      eval "$("$b" shellenv)"
      grep -qs 'brew shellenv' "$HOME/.zprofile" || printf '\neval "$(%s shellenv)"\n' "$b" >> "$HOME/.zprofile"
      record_header "Homebrew" "- Homebrew: installed into $(dirname "$(dirname "$b")") by its official installer." \
        "  Also added a line to ~/.zprofile so Terminal finds it." "  To remove: see 'Uninstall Homebrew' on brew.sh."
      BREW_STATE=yes; return 0
    fi
  done
  return 1
}

# Installs a .app from a zip download into /Applications if writable, else ~/Applications.
install_app_zip() { # url "App Name.app"
  curl -fsSL --retry 3 -o "$WORK/app.zip" "$1" || return 1
  rm -rf "$WORK/app" && mkdir -p "$WORK/app" && ditto -x -k "$WORK/app.zip" "$WORK/app" || return 1
  local dest="/Applications"
  [ -w "$dest" ] || { dest="$HOME/Applications"; mkdir -p "$dest"; }
  [ -d "$WORK/app/$2" ] || return 1
  mv "$WORK/app/$2" "$dest/$2"
}

install_git() {
  if use_brew; then brew install git && return 0; fi
  say "Apple will now show a window asking to install the \"command line developer tools\"." \
      "This is Apple's own package that contains Git. Click Install, then Agree, and wait until it says it is done (5 to 20 minutes)."
  xcode-select --install >/dev/null 2>&1
  ask "When Apple's installer says it is done, press Return."
  git_ready
}
install_gh() {
  if use_brew; then brew install gh && return 0; fi
  local v a
  curl -fsSL --retry 3 -o "$WORK/gh-release.json" https://api.github.com/repos/cli/cli/releases/latest || return 1
  v=$(sed -n 's/.*"tag_name": *"v\([^"]*\)".*/\1/p' "$WORK/gh-release.json" | head -1)
  [ -n "$v" ] || return 1
  a=amd64; [ "$ARCH" = arm64 ] && a=arm64
  curl -fsSL --retry 3 -o "$WORK/gh.zip" "https://github.com/cli/cli/releases/download/v$v/gh_${v}_macOS_${a}.zip" || return 1
  rm -rf "$WORK/gh" && unzip -q "$WORK/gh.zip" -d "$WORK/gh" || return 1
  add_local_path
  cp "$WORK"/gh/gh_*/bin/gh "$LOCAL_BIN/gh" && chmod +x "$LOCAL_BIN/gh"
}
install_node() {
  # Always the official LTS build from nodejs.org, for this user only; no admin, no Homebrew needed.
  local v a
  curl -fsSL --retry 3 -o "$WORK/node-index.json" https://nodejs.org/dist/index.json || return 1
  v=$(grep -v '"lts":false' "$WORK/node-index.json" | grep '"version"' | head -1 | sed 's/.*"version":"\(v[^"]*\)".*/\1/')
  [ -n "$v" ] || return 1
  a=x64; [ "$ARCH" = arm64 ] && a=arm64
  curl -fsSL --retry 3 -o "$WORK/node.tgz" "https://nodejs.org/dist/$v/node-$v-darwin-$a.tar.gz" || return 1
  rm -rf "$WORK/node" && mkdir -p "$WORK/node" && tar -xzf "$WORK/node.tgz" -C "$WORK/node" --strip-components 1 || return 1
  add_local_path
  rm -rf "$NODE_HOME" && mkdir -p "$(dirname "$NODE_HOME")" && mv "$WORK/node" "$NODE_HOME"
}
install_vercel() {
  installed node || install_node || return 1
  add_local_path
  npm install -g --no-fund --no-update-notifier vercel || npm install -g --no-fund --no-update-notifier --prefix "$NODE_HOME" vercel
}
install_claude() {
  add_local_path
  curl -fsSL https://claude.ai/install.sh | bash
}
install_desktop() {
  if use_brew; then brew install --cask github && return 0; fi
  local u="https://central.github.com/deployments/desktop/desktop/latest/darwin"
  [ "$ARCH" = arm64 ] && u="$u-arm64"
  install_app_zip "$u" "GitHub Desktop.app"
}
install_vscode() {
  if use_brew; then brew install --cask visual-studio-code && return 0; fi
  install_app_zip "https://update.code.visualstudio.com/latest/darwin-universal/stable" "Visual Studio Code.app"
}

setup_tools() {
  step "Developer tools"
  printf 'Pick what you need. Anything already installed is skipped.\n\n'
  local i=1 k mark
  for k in $TOOL_KEYS; do
    mark=""; installed "$k" && mark="  (already installed)"
    printf '  %s  %-16s %s%s\n' "$i" "$(tool_label "$k")" "$(tool_why "$k")" "$mark"
    i=$((i + 1))
  done
  printf '  a  All of the above\n'
  ask "Type the numbers you want, separated by spaces (for example: 1 2 5), or press Return to skip:"
  local picked="" n
  case "$REPLY" in *a*|*A*) picked="$TOOL_KEYS" ;; *)
    for n in $(printf '%s' "$REPLY" | tr ',' ' '); do
      case "$n" in ''|*[!0-9]*) continue ;; esac
      k=$(printf '%s\n' $TOOL_KEYS | sed -n "${n}p")
      [ -n "$k" ] && picked="$picked $k"
    done ;;
  esac
  # Vercel CLI runs on Node.js.
  case " $picked " in *" vercel "*) case " $picked " in *" node "*) ;; *) picked="node $picked" ;; esac ;; esac
  [ -n "$(printf '%s' "$picked" | tr -d ' ')" ] || { printf 'No tools picked.\n'; return; }

  # Decide on Homebrew before showing the plan, so the plan says exactly what will happen.
  local need_brew=""
  for k in git gh desktop vscode; do
    case " $picked " in *" $k "*) installed "$k" || need_brew=1 ;; esac
  done
  [ -n "$need_brew" ] && [ -z "$BREW_STATE" ] && use_brew

  step "Here is exactly what will happen"
  local any=""
  for k in $TOOL_KEYS; do
    case " $picked " in *" $k "*) ;; *) continue ;; esac
    if installed "$k"; then say "  $(tool_label "$k"): already installed, nothing to do."; continue; fi
    any=1
    say "  $(tool_label "$k"): $(tool_why "$k")" \
        "      From:     $(tool_from "$k")" \
        "      Goes to:  $(tool_where "$k")" \
        "      Asks you: $(tool_asks "$k")" \
        "      Remove:   $(tool_remove "$k")"
  done
  [ -n "$any" ] || { say "Nothing to install."; return; }
  say "" "Nothing has been installed yet. Sizes are approximate." \
      "A record of everything installed, with how to remove it, will be saved in:" "  $RECORD"
  ask "Install these now? Type y and press Return, or just press Return to cancel:"
  case "$REPLY" in y|Y|yes|Yes) ;; *) say "Cancelled. Nothing was installed."; return ;; esac
  record_header "Developer tools"

  local results=""
  for k in $TOOL_KEYS; do
    case " $picked " in *" $k "*) ;; *) continue ;; esac
    if installed "$k"; then
      results="$results$(tool_label "$k")|already installed: $(version_of "$k")\n"; continue
    fi
    step "Installing $(tool_label "$k")"
    say "  From:    $(tool_from "$k")" "  Goes to: $(tool_where "$k")"
    if "install_$k" && installed "$k"; then
      results="$results$(tool_label "$k")|installed: $(version_of "$k")\n"
      record "- $(tool_label "$k") ($(version_of "$k")): $(tool_why "$k")." \
             "  From: $(tool_from "$k"). Location: $(tool_where "$k")." \
             "  To remove: $(tool_remove "$k")."
    else
      results="$results$(tool_label "$k")|NOT installed, see the guide's developer tools section\n"
      record "- $(tool_label "$k"): the install did not finish." "  If anything was left behind, remove it with: $(tool_remove "$k")"
    fi
  done

  step "Developer tools summary"
  printf "$results" | while IFS='|' read -r name status; do [ -n "$name" ] && printf '  %-16s %s\n' "$name" "$status"; done
  printf '\nA record of what was installed and how to remove each item is in:\n  %s\n' "$RECORD"
  printf '\nOpen a NEW Terminal window before using these commands, so it picks up the new tools.\n'
  printf 'Next steps for developers: run "gh auth login", and "claude" to sign in to Claude Code.\n'
}

# ---------------------------------------------------------------------------
clear
printf '\033[1mProject Brain setup for Mac\033[0m\n'
BRAIN_DONE=""
MODE=""
for arg in "$@"; do [ "$arg" = "--tools" ] && MODE=3; done
if [ -z "$MODE" ]; then
  printf '\nWhat do you want to set up?\n'
  printf '  1  Project Brain only (most people choose this; installs nothing)\n'
  printf '  2  Project Brain and developer tools (Git, GitHub CLI, Node.js, Vercel CLI, Claude Code and more)\n'
  printf '  3  Developer tools only\n'
  ask "Type 1, 2 or 3 and press Return:"
  MODE="$REPLY"
fi
case "$MODE" in
  2) setup_brain; setup_tools ;;
  3) setup_tools ;;
  *) setup_brain ;;
esac

step "Done."
if [ -n "$BRAIN_DONE" ]; then
  cat "$BRAIN_HOME/START HERE.txt" 2>/dev/null || true
  open "$BRAIN_HOME"
  claude_app && open -a Claude
fi
finish
