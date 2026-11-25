---
name: release-notes
description: Draft user-facing release notes from git history. Use when the user asks for release notes, "what changed since the last release", or notes for a version or tag.
---
<!-- Example Claude Code skill. Guide: https://store.frankfor.you/guides/claude-code-skills-examples.html -->
# Release notes

1. Find the previous tag: `git describe --tags --abbrev=0`. If the user named a range, use that instead.
2. Run `scripts/collect-commits.sh <from-ref> <to-ref>` to list commits with PR numbers.
3. Group into: Added, Changed, Fixed, Removed. Drop merge commits, dependency bumps and CI-only changes unless they affect users.
4. Write each item from the user's point of view ("You can now export to CSV"), not the implementer's ("add CsvExporter").
5. Mark breaking changes with a **Breaking:** prefix and say what the user must do.
6. Use `template.md` for the layout. Output Markdown only; do not edit any files unless asked.

Do not invent changes. If a commit message is unclear, read the diff; if it is still unclear, list it under "Needs confirmation".
