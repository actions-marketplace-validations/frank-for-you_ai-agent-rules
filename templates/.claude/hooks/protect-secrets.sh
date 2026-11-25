#!/usr/bin/env bash
# protect-secrets.sh: PreToolUse hook on Edit|Write|Read that refuses secret-looking paths.
# Guide: https://store.frankfor.you/guides/claude-code-hooks-examples.html
path=$(jq -r '.tool_input.file_path // ""')
case "$path" in
  *.env|*.env.*|*.pem|*credentials*) echo "Blocked: secret file ($path)" >&2; exit 2;;
esac
exit 0
