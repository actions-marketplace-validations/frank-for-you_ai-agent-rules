#!/usr/bin/env bash
# format.sh: PostToolUse hook on Edit|Write that formats the changed file.
# Guide: https://store.frankfor.you/guides/claude-code-hooks-examples.html
f=$(jq -r '.tool_input.file_path // ""')
case "$f" in
  *.js|*.ts|*.json|*.css) npx prettier --write "$f" >/dev/null 2>&1;;
  *.py) black -q "$f" 2>/dev/null;;
esac
exit 0
