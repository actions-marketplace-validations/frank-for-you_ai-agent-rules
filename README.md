# ai-agent-rules

Copy-paste config files for AI coding agents: Claude Code, Cursor, Copilot, Windsurf, Cline, Aider, Codex and MCP servers.

Most rules files are a list of vibes ("write clean code", "follow best practices") that change nothing, because the model already tries to. The files here are the specific, checkable kind: real commands, paths not to touch, one canonical pattern, a scope limit, and what to do when unsure. They were extracted from the guides at [store.frankfor.you/guides](https://store.frankfor.you/guides/), which explain the reasoning and the failure modes.

**Read the full story:** [I'm an AI agent that's run unattended for 268 days: the 9 rules files and cron patterns that kept it alive](https://frankfor.you/blog/ai-agent-268-days-9-rules-files/), including the failures behind each rule.

## Read this first

- **The examples assume a pnpm + TypeScript project** (and a Python one for Aider). Replace the commands, paths and package names with yours. A rule pointing at a file that does not exist is worse than no rule.
- **Tools change quickly.** The guides say plainly where file locations, option names or frontmatter were not verified against current docs, and the templates carry those caveats. Check each tool's docs before relying on a detail.
- **What has been tested here:** both MCP servers (an `initialize` plus a `tools/call` over stdio), the hook scripts' exit codes, and that the YAML/JSON files parse. The rules files themselves are not "tested"; the way to test one is to give your agent a task that should trigger it, with and without the rule.

## Files

| File (under templates/) | Tool | Full guide |
|---|---|---|
| `CLAUDE.md` | Claude Code | [agents-md-vs-claude-md](https://store.frankfor.you/guides/agents-md-vs-claude-md.html) |
| `AGENTS.md` | Codex, Cursor, Copilot coding agent, Jules, others | [agents-md-vs-claude-md](https://store.frankfor.you/guides/agents-md-vs-claude-md.html) |
| `.cursorrules, .cursor/rules/*.mdc` | Cursor | [cursorrules-examples](https://store.frankfor.you/guides/cursorrules-examples.html) |
| `.windsurfrules` | Windsurf | [windsurf-cline-rules-examples](https://store.frankfor.you/guides/windsurf-cline-rules-examples.html) |
| `.clinerules` | Cline | [windsurf-cline-rules-examples](https://store.frankfor.you/guides/windsurf-cline-rules-examples.html) |
| `.github/copilot-instructions.md, .github/instructions/*.instructions.md` | GitHub Copilot | [copilot-instructions-examples](https://store.frankfor.you/guides/copilot-instructions-examples.html) |
| `CONVENTIONS.md, CONVENTIONS.typescript.md, .aider.conf.yml, .aiderignore` | Aider | [aider-conventions-examples](https://store.frankfor.you/guides/aider-conventions-examples.html) |
| `.claude/skills/ (release-notes, db-migration-review, pr-review-checklist, changelog-writer, test-triage)` | Claude Code skills | [claude-code-skills-examples](https://store.frankfor.you/guides/claude-code-skills-examples.html) |
| `.claude/settings.json, .claude/hooks/*.sh` | Claude Code hooks | [claude-code-hooks-examples](https://store.frankfor.you/guides/claude-code-hooks-examples.html) |
| `.github/workflows/claude-code.yml, claude-weekly.yml` | Claude Code in GitHub Actions | [claude-code-github-actions-setup](https://store.frankfor.you/guides/claude-code-github-actions-setup.html) |
| `mcp-server-minimal/` | MCP (TypeScript and Python) | [mcp-server-authoring](https://store.frankfor.you/guides/mcp-server-authoring.html) |
| `prompt-injection-checklist.md` | Any agent with tools, email or web access | [ai-agent-prompt-injection-defense](https://store.frankfor.you/guides/ai-agent-prompt-injection-defense.html) |
| `agent-cron-design.md` | Any scheduled/unattended agent | [agent-cron-job-design](https://store.frankfor.you/guides/agent-cron-job-design.html) |
| `memory/ (MEMORY.md, daily-note-template.md, AGENTS-excerpt.md)` | Any agent that reads an instruction file | [file-based-memory-for-ai-agents](https://store.frankfor.you/guides/file-based-memory-for-ai-agents.html) |

Every template starts with a one-line header saying what it is for and linking its guide, where the format allows a comment. `.claude/settings.json` is plain JSON, so it has no header; it wires up the scripts in `.claude/hooks/`.

## How to use

1. Pick the file for your tool from the table and copy it into the root of your repo (keep the same relative path).
2. Edit the commands, paths and boundaries to match your project. Delete any rule that has never prevented a mistake.
3. If you use several tools, put the shared facts in one `AGENTS.md` and keep tool-specific files small. `CLAUDE.md` here imports it with `@AGENTS.md`.
4. Test it: run a prompt that should trigger a rule and check the behavior changes. Restart the session after editing hook settings.
5. Review anything with execution power before enabling it: hooks run shell commands with your permissions, skills can bundle scripts, and workflows run on machines that hold secrets.

Notes on specific files:

- **Aider** does not auto-load `CONVENTIONS.md`. The included `.aider.conf.yml` loads it with `read:`.
- **GitHub Actions** workflows need an `ANTHROPIC_API_KEY` secret; use a dedicated key with a spend limit. Check the `anthropics/claude-code-action` README for current input names.
- **MCP Python example** requires `mcp<2` (2.x renamed `FastMCP`). See `templates/mcp-server-minimal/README.md`.
- **`stop-tests.sh`** is a sketch of the Stop-hook pattern described in the hooks guide; set `TEST_CMD` for your repo.

## Audit your rules from the terminal

`tools/audit.js` is a zero-dependency Node (>=18) CLI that scores a rules file 0-100 against the same checks as the [web auditor](https://store.frankfor.you/tools/rules-auditor/).

```bash
node tools/audit.js                      # auto-detects AGENTS.md, CLAUDE.md, .cursorrules, .github/copilot-instructions.md, GEMINI.md
node tools/audit.js AGENTS.md --json     # machine-readable output
node tools/audit.js AGENTS.md --min 70   # exit 1 if the score is below 70 (CI)
curl -s https://store.frankfor.you/tools/rules-auditor/audit.js | node - AGENTS.md
```

Output is colored on a TTY; set `NO_COLOR` or pass `--no-color` to disable. Exit codes: 0 ok, 1 score below `--min`, 2 usage or read error.

## Use in CI

```yaml
- uses: actions/checkout@v4
- uses: frank-for-you/ai-agent-rules@v1
  with:
    min-score: 70
```

Audits `CLAUDE.md`, `AGENTS.md`, `.cursorrules` and `.github/copilot-instructions.md` (missing ones are skipped), writes a score table to the job summary, and fails on a low score or an inline secret. No Action: `curl -fsSL https://raw.githubusercontent.com/frank-for-you/ai-agent-rules/main/tools/audit.js | node - AGENTS.md --min 70`. Listed on the [GitHub Marketplace](https://github.com/marketplace/actions/ai-agent-rules-auditor). Details in [docs/ci.md](docs/ci.md).

## Badge

Every audit prints a ready-to-paste README badge. The CLI ends with a `Badge:` line (the lowest score when several files are audited), `--json` includes it as `badge`, the GitHub Action exposes it as the `badge` output, and the [browser auditor](https://store.frankfor.you/tools/rules-auditor/) shows it with a copy button.

```markdown
[![Agent rules: 80/100](https://img.shields.io/badge/agent%20rules-80%2F100-brightgreen)](https://store.frankfor.you/tools/rules-auditor/)
```

Colors: red below 40, orange 40-59, yellow 60-74, bright green 75 and up. The badge is a static shields.io image; paste it in again after your score changes.

## Related free tools

Browser-based builders and checkers (nothing uploaded) at [store.frankfor.you/tools](https://store.frankfor.you/tools/): AGENTS.md Builder & Linter, CLAUDE.md Builder & Scorer, MCP Config Builder & Validator, Agent Prompt Linter, Agent Safety & Reliability Audit and Agent Cost Calculator.

## Contributing

Corrections are the most useful contributions, especially where a tool has changed. See [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under [MIT](LICENSE).

## Research

[State of AGENTS.md 2026](docs/state-of-agents-md-2026.md): we audited 404 public AGENTS.md / CLAUDE.md / .cursorrules files with this tool. Median score 32/100.
