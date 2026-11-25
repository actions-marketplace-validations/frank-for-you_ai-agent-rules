---
name: changelog-writer
description: Add entries to CHANGELOG.md in Keep a Changelog format. Use when the user asks to update the changelog or after finishing a user-visible change.
---
<!-- Example Claude Code skill. Guide: https://store.frankfor.you/guides/claude-code-skills-examples.html -->
# Changelog entries

- Edit only the `## [Unreleased]` section of CHANGELOG.md. Never touch released sections.
- Put each entry under one of: Added, Changed, Deprecated, Removed, Fixed, Security. Create the subsection if missing.
- One line per change, imperative or past tense matching the existing entries. Link the PR or issue if the number is known.
- Skip internal-only changes (refactors, tests, CI) unless asked.
- If CHANGELOG.md does not exist, ask before creating it.
- Show the resulting diff of CHANGELOG.md when done.
