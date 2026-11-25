#!/usr/bin/env bash
# scripts/collect-commits.sh
set -euo pipefail
git log --no-merges --pretty=format:'%h %s' "$1..${2:-HEAD}"
