#!/usr/bin/env bash
# stop-tests.sh: Stop hook that runs tests and keeps the agent working if they fail.
# Guide: https://store.frankfor.you/guides/claude-code-hooks-examples.html
# The guide describes this pattern in prose; this script is a sketch of it. Set TEST_CMD for your repo.
input=$(cat)
# Loop guard: if a stop hook is already active, let the agent stop.
[ "$(echo "$input" | jq -r '.stop_hook_active // false')" = "true" ] && exit 0
TEST_CMD="${TEST_CMD:-pnpm vitest run}"
if ! out=$(cd "${CLAUDE_PROJECT_DIR:-.}" && $TEST_CMD 2>&1); then
  echo "Tests failed; fix them before finishing:" >&2
  echo "$out" | tail -n 30 >&2
  exit 2
fi
exit 0
