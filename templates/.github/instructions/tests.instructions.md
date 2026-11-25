---
applyTo: "**/*.test.ts,**/*.test.tsx"
---
<!-- Path-specific Copilot instructions: loads only for matching files. Verify the applyTo glob format in the GitHub docs. Guide: https://store.frankfor.you/guides/copilot-instructions-examples.html -->
- One behavior per test; name it "does X when Y".
- No snapshot tests for logic. Assert on values.
- Mock only at the network boundary (msw handlers in test/mocks). Do not mock our own modules.
- Every bug fix gets a regression test that fails without the fix.
