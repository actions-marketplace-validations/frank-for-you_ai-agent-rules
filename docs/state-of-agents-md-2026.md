# State of AGENTS.md 2026

We scored 404 public agent-instruction files (154 AGENTS.md, 154 CLAUDE.md, 96 .cursorrules) from GitHub code search with `tools/audit.js`. Aggregates only; no repo names, URLs or contents were stored.

- Median score **32/100** (mean 31.9, max 68); 1.5% scored 50+, none reached 75.
- Pass rates: search-before-asking 0.5%, cron safeguards 0.5%, token cap 1.2%, write-it-down 6.7%, sub-agent rules 9.9%, safety rules 17.6%, short/skimmable 61.9%.
- 0 files contained secret-like strings.

Caveats: search-ranked (non-random) sample, regex heuristics, and the 8 rules target unattended agents, so many interactive-assistant files are not expected to cover them.

Full write-up: https://store.frankfor.you/guides/state-of-agents-md-2026.html
Data: `research/results.json`. Reproduce: `GH_TOKEN=... node research/collect.js 400 && node research/aggregate.js`.
