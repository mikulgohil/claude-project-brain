#!/bin/bash
# Builds the files people download from the setup page (docs/setup-guide/index.html).
# Used by .github/workflows/setup-assets.yml, which uploads them to the "setup" release,
# so the download links on the page never change:
#   https://github.com/<owner>/<repo>/releases/download/setup/<file>
#
# Usage: bash scripts/build-setup-assets.sh <output dir>
#
# hztl-project-brain-plugin.zip   the plugin, plugin.json at the zip's top level (what "Upload plugin" needs)
# project-brain-setup-assistant.md   the instructions Claude follows as a setup assistant
set -euo pipefail

out="${1:?usage: build-setup-assets.sh <output dir>}"
root="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$out"
out="$(cd "$out" && pwd)"
rm -f "$out/hztl-project-brain-plugin.zip" "$out/project-brain-setup-assistant.md"

( cd "$root/plugins/hztl-project-brain" && zip -qrX "$out/hztl-project-brain-plugin.zip" . -x 'evals/*' -x '*.DS_Store' )
cp "$root/setup/CLAUDE-SETUP.md" "$out/project-brain-setup-assistant.md"

# Fail loudly if a zip lost the layout Claude needs.
# (Listings are captured first: grep -q exits early, which pipefail would report as a failure.)
plugin_list="$(unzip -l "$out/hztl-project-brain-plugin.zip")"
grep -q ' \.claude-plugin/plugin\.json$' <<<"$plugin_list" || { echo "plugin.json is not at the top of the plugin zip" >&2; exit 1; }
ls -l "$out"
