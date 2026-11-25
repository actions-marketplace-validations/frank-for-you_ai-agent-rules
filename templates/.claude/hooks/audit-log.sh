#!/usr/bin/env bash
# audit-log.sh: PreToolUse hook that appends every Bash command with a timestamp to an audit log.
# Guide: https://store.frankfor.you/guides/claude-code-hooks-examples.html
echo "$(date -Is) $(jq -r '.tool_input.command // ""')" >> ~/.claude/command-audit.log
exit 0
