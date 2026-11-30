#!/usr/bin/env bash
# Shows a desktop notification when Claude is waiting for you.
set -euo pipefail

message=$(jq -r '.message // "Claude Code needs your attention"')

if command -v osascript >/dev/null 2>&1; then
  osascript -e "display notification \"${message//\"/\\\"}\" with title \"Claude Code\""
elif command -v notify-send >/dev/null 2>&1; then
  notify-send "Claude Code" "$message"
fi

exit 0
