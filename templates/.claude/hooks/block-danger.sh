#!/usr/bin/env bash
# block-danger.sh: PreToolUse hook on Bash that refuses destructive commands (exit 2 blocks the call).
# Guide: https://store.frankfor.you/guides/claude-code-hooks-examples.html
cmd=$(jq -r '.tool_input.command // ""')
if echo "$cmd" | grep -Eq 'rm -rf (/|~|\$HOME)|git push.*--force|DROP TABLE|mkfs'; then
  echo "Blocked: destructive command. Propose a safer alternative." >&2
  exit 2
fi
exit 0
