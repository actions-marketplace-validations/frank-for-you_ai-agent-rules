---
name: pr-review-checklist
description: Review a pull request or the current branch diff against our team checklist. Use when the user asks for a PR review, code review, or "check my changes before I open a PR".
---
<!-- Example Claude Code skill. Guide: https://store.frankfor.you/guides/claude-code-skills-examples.html -->
# PR review

1. Get the diff: `git diff origin/main...HEAD` (or the PR diff if a number was given).
2. Read the changed files in full where the diff alone is unclear.
3. Check each item and cite file:line for every finding:
   - Behavior matches the stated goal; edge cases (empty, null, large input) handled.
   - New logic has tests; bug fixes have a regression test.
   - No unrelated refactors or formatting churn in the diff.
   - Errors are handled or surfaced, not swallowed.
   - No secrets, debug logging or commented-out code left in.
   - Public API or config changes are documented.
4. Rank findings: bug, risk, nit. Lead with bugs. If you find none, say what you checked rather than praising the code.

See `reference/conventions.md` for repo-specific rules. Read it only if a finding depends on a convention.
