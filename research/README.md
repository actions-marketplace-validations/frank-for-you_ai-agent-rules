# research/
- `collect.js`: samples public files via GitHub code search (needs `GH_TOKEN`), scores them with `tools/audit.js`, writes `raw-aggregate.json` (type, size, lines, score, per-rule pass/fail only).
- `aggregate.js`: turns that into `results.json`.
