# Running the auditor in CI

The auditor scores each rules file 0-100 (see `tools/audit.js`). In CI you usually want two things: a minimum score, and a hard stop on inline secrets.

## GitHub Action

```yaml
- uses: actions/checkout@v4
- uses: frank-for-you/ai-agent-rules@v1
  with:
    files: "CLAUDE.md AGENTS.md"   # optional, space-separated
    min-score: 70                  # optional
    fail-on-secrets: true          # optional
```

| Input | Default | Meaning |
|---|---|---|
| `files` | `CLAUDE.md AGENTS.md .cursorrules .github/copilot-instructions.md` | Files to audit. Missing files are skipped; if none exist the step passes. |
| `min-score` | `70` | Every audited file must score at least this. |
| `fail-on-secrets` | `true` | Fail when a secret is found inline. A secret also caps the score at 25, so it fails `min-score` too unless `min-score` is 25 or lower. |

A markdown score table is written to the job summary. The step exits 1 on failure.

## Output

| Output | Meaning |
|---|---|
| `badge` | README badge markdown for the lowest score among audited files. Also printed in the job summary. |

```yaml
- id: rules
  uses: frank-for-you/ai-agent-rules@v1
- run: echo '${{ steps.rules.outputs.badge }}'
```

## Without the Action

```bash
curl -fsSL https://raw.githubusercontent.com/frank-for-you/ai-agent-rules/main/tools/audit.js | node - AGENTS.md --min 70
```

Exit codes: 0 ok, 1 below `--min`, 2 usage or read error. Requires Node 18+, which GitHub-hosted runners include.
