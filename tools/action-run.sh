#!/usr/bin/env bash
# Wrapper for the GitHub Action. Skips missing files, writes a markdown summary,
# exits 1 if any score is below MIN_SCORE or (FAIL_ON_SECRETS=true) a secret is found.
# Usage: action-run.sh MIN_SCORE FAIL_ON_SECRETS FILES...   (FILES space-separated, one arg ok)
set -u
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
min="${1:-70}"; fos="${2:-true}"; shift 2 || true
summary="${GITHUB_STEP_SUMMARY:-/dev/null}"

found=()
for f in $*; do
  if [ -f "$f" ]; then found+=("$f"); else echo "Skipping missing file: $f"; fi
done
if [ "${#found[@]}" -eq 0 ]; then
  echo "No rules files found; nothing to audit."
  echo "### AI Agent Rules Auditor"$'\n'"No rules files found; nothing to audit." >> "$summary"
  exit 0
fi

json="$(mktemp)"; trap 'rm -f "$json"' EXIT
node "$here/audit.js" "${found[@]}" --json --min "$min" > "$json"; code=$?
if [ "$code" -ge 2 ]; then echo "audit.js failed (exit $code)" >&2; exit "$code"; fi

AUDIT_JSON="$json" MIN="$min" FOS="$fos" SUMMARY="$summary" node -e '
const fs = require("fs");
const d = JSON.parse(fs.readFileSync(process.env.AUDIT_JSON, "utf8"));
const min = Number(process.env.MIN), fos = process.env.FOS === "true";
let bad = false;
let md = "### AI Agent Rules Auditor\n\n| File | Score | Grade | Result |\n|---|---|---|---|\n";
for (const r of d.reports) {
  const low = r.score < min, sec = r.hardFail && fos;
  if (low || sec) bad = true;
  md += "| `" + r.file + "` | " + r.score + "/100 | " + r.grade + " | " + (sec ? "secret found" : low ? "below " + min : "ok") + " |\n";
  console.log(r.file + ": " + r.score + "/100 " + r.grade + (r.hardFail ? " (secret found)" : ""));
}
const fails = d.reports.flatMap(r => r.results.filter(x => !x.ok).map(x => "- `" + r.file + "`: " + x.name + (x.detail ? " (" + x.detail + ")" : "") + ". " + x.fix));
if (fails.length) md += "\n<details><summary>Failed checks</summary>\n\n" + fails.join("\n") + "\n\n</details>\n";
const badge = d.badge;
if (badge) {
  md += "\nBadge for your README:\n\n```markdown\n" + badge + "\n```\n";
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, "badge=" + badge + "\n");
}
fs.appendFileSync(process.env.SUMMARY, md);
if (bad) console.error("Failed: score below " + min + " or secret found");
process.exit(bad ? 1 : 0);
'
