---
name: test-triage
description: Diagnose failing or flaky tests. Use when the user pastes test output, says tests are failing or flaky, or CI is red.
---
<!-- Example Claude Code skill. Guide: https://store.frankfor.you/guides/claude-code-skills-examples.html -->
# Test triage

1. Reproduce first. Run only the failing test file or test name, not the whole suite. If it passes alone but fails in the suite, suspect shared state or ordering.
2. Classify the failure before touching code:
   - Real regression: the code changed behavior. Find the commit with `git log -p` on the relevant file.
   - Test bug: wrong assertion, stale fixture, hard-coded date or ID.
   - Flaky: timing, randomness, network, ordering. Run it 10 times to confirm.
   - Environment: missing env var, dependency version, port in use.
3. Report the classification and the evidence (command and output) before proposing a fix.
4. Fix the root cause. Do not add sleeps or retries to hide flakiness, and do not delete or loosen assertions to get green.
5. Re-run the single test, then the surrounding file, and report both results.

If you cannot reproduce it, say so and list what you tried.
