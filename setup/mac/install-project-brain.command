#!/bin/bash
# Project Brain installer for Mac.
# Guide: docs/guides/non-technical-setup.md
#
# Needs nothing installed: only curl, unzip and zip, which every Mac has.
# Does NOT install Homebrew, git, the GitHub CLI or Node.
# Changes only: Documents/Project Brain (created or updated).
# A folder that is replaced is renamed with a date, never deleted.
#
# Run it either way:
#   1. Double-click this file (if macOS blocks it, see the guide, "Mac says it cannot be opened").
#   2. Paste into Terminal:
#      bash -c "$(curl -fsSL https://raw.githubusercontent.com/mikulgohil/claude-project-brain/main/setup/mac/install-project-brain.command)"
#
# Bash 3.2 compatible (the version macOS ships).

set -u

# Change these two lines when the plugin repo moves to the company GitHub organisation.
REPO="mikulgohil/claude-project-brain"
BRANCH="main"

BRAIN_HOME="$HOME/Documents/Project Brain"
PLUGIN_ZIP="$BRAIN_HOME/project-brain-plugin.zip"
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

clear
printf '\033[1mProject Brain setup for Mac\033[0m\n'
printf 'This takes about a minute. It installs nothing except files in Documents/Project Brain.\n'

# 1. Claude Desktop -----------------------------------------------------------
step "Step 1 of 4: checking the Claude desktop app"
if [ -d "/Applications/Claude.app" ] || [ -d "$HOME/Applications/Claude.app" ]; then
  printf 'Claude is installed.\n'
else
  printf 'Claude is not installed yet. Opening the download page in your browser.\n'
  printf 'Download Claude for Mac, open the downloaded file, and drag Claude into Applications.\n'
  open "https://claude.ai/download"
  ask "When Claude is installed, press Return to continue."
  if [ ! -d "/Applications/Claude.app" ] && [ ! -d "$HOME/Applications/Claude.app" ]; then
    printf 'Claude still is not in Applications. Setup will continue; install it before step 3 of the guide.\n'
  fi
fi

# 2. Download the plugin -----------------------------------------------------
step "Step 2 of 4: downloading Project Brain"
mkdir -p "$BRAIN_HOME" || fail "Could not create $BRAIN_HOME."
curl -fsSL --retry 3 -o "$WORK/repo.zip" "https://codeload.github.com/$REPO/zip/refs/heads/$BRANCH" \
  || fail "Could not download from GitHub. Check your internet connection, or a company network may block GitHub downloads (use option 3 in the guide)."
unzip -q "$WORK/repo.zip" -d "$WORK/repo" || fail "The download was damaged. Run the setup again."
SRC="$(find "$WORK/repo" -mindepth 1 -maxdepth 1 -type d | head -1)"
[ -f "$SRC/plugins/project-brain/.claude-plugin/plugin.json" ] || fail "The download did not contain the plugin."

# 3. Package the plugin as a zip Claude can upload ---------------------------
step "Step 3 of 4: preparing the plugin file"
STAGE="$WORK/stage"
cp -R "$SRC/plugins/project-brain" "$STAGE" || fail "Could not copy the plugin files."
rm -rf "$STAGE/evals"                      # test suite, not needed to use the plugin
find "$STAGE" -name '.DS_Store' -delete
rm -f "$PLUGIN_ZIP"
( cd "$STAGE" && zip -qrX "$PLUGIN_ZIP" . ) 2>/dev/null \
  || ditto -c -k --norsrc "$STAGE" "$PLUGIN_ZIP" \
  || fail "Could not create the plugin zip."
VERSION=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$SRC/plugins/project-brain/.claude-plugin/plugin.json")
printf 'Plugin file ready (version %s): %s\n' "$VERSION" "$PLUGIN_ZIP"

# 4. Project brain folder ----------------------------------------------------
step "Step 4 of 4: which project brain do you want on this computer?"
printf '  1  The demo project (Harbourline website, sample data, good for trying it out)\n'
printf '  2  A brain zip file my tech lead sent me\n'
printf '  3  None, I use the GitHub connector\n'
ask "Type 1, 2 or 3 and press Return:"
CHOICE="$REPLY"
BRAIN_DIR=""

case "$CHOICE" in
  1)
    BRAIN_DIR="$BRAIN_HOME/Harbourline website"
    move_aside "$BRAIN_DIR"
    cp -R "$SRC/demo/harbourline-website" "$BRAIN_DIR" || fail "Could not copy the demo brain."
    ;;
  2)
    printf 'Drag the zip file from Finder into this window, then press Return.\n'
    ask ">"
    # Terminal escapes spaces when a file is dropped; also strip quotes and trailing spaces.
    ZIP_PATH=$(printf '%s' "$REPLY" | sed -e 's/\\ / /g' -e "s/^['\"]//" -e "s/['\"] *\$//" -e 's/ *$//')
    [ -f "$ZIP_PATH" ] || fail "Could not find the file: $ZIP_PATH"
    unzip -q "$ZIP_PATH" -d "$WORK/brain" || fail "That file is not a zip, or it is damaged."
    ROOT="$(brain_root_in "$WORK/brain")"
    NAME="$(basename "$ZIP_PATH" .zip)"
    BRAIN_DIR="$BRAIN_HOME/$NAME"
    move_aside "$BRAIN_DIR"
    cp -R "$ROOT" "$BRAIN_DIR" || fail "Could not copy the brain folder."
    rm -rf "$BRAIN_DIR/__MACOSX"
    ;;
  *)
    printf 'Skipped. You will use the GitHub connector (option 1 in the guide).\n'
    ;;
esac

if [ -n "$BRAIN_DIR" ] && [ ! -f "$BRAIN_DIR/docs/brain.yaml" ] && [ -z "$(find "$BRAIN_DIR" -maxdepth 4 -name brain.yaml -print -quit)" ]; then
  printf '\033[33mWarning:\033[0m this folder has no brain.yaml, so it may not be a project brain. Check with your tech lead.\n'
fi

# Next steps file -------------------------------------------------------------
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
   2. Pick the project folder inside: $BRAIN_HOME
   3. Allow Claude to use the folder when asked.

C. Connect your work accounts (once)
   Customize (or Settings) > Connectors > Connect: Atlassian (Jira and Confluence), Slack, Microsoft 365.

D. Say: "Work on <project name>"
   The demo project is called "Harbourline website".

To update later, run the setup again. Your old folder is kept with a date in its name.
Full guide: https://github.com/$REPO/blob/$BRANCH/docs/guides/non-technical-setup.md
EOF

step "Done."
cat "$BRAIN_HOME/START HERE.txt" 2>/dev/null || true
open "$BRAIN_HOME"
if [ -d "/Applications/Claude.app" ] || [ -d "$HOME/Applications/Claude.app" ]; then open -a Claude; fi
finish
