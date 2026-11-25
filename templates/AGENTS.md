<!-- AGENTS.md: tool-neutral project instructions read by Codex, Cursor, Copilot coding agent, Jules and others. Replace the example commands and paths with yours. Guide: https://store.frankfor.you/guides/agents-md-vs-claude-md.html -->

# Project instructions

## Commands
- Install: pnpm install (never npm or yarn; the lockfile is pnpm-lock.yaml)
- Typecheck: pnpm tsc --noEmit
- Test one file: pnpm vitest run path/to/file.test.ts
- Lint: pnpm eslint . --max-warnings 0
After any code change, run typecheck and the relevant test file before saying you are done.

## Do not edit
- src/generated/** (produced by `pnpm codegen`; change the schema instead)
- migrations/** already committed; add a new migration, never modify an old one
- .env*, pnpm-lock.yaml (unless explicitly asked)
If a task seems to require editing these, stop and explain why instead.

## Data fetching
- Use the useQuery wrappers in src/hooks/queries/. Copy src/hooks/queries/useProject.ts as the template.
- Do not call fetch() directly in components.
- Do not add new state libraries. We use Zustand only, in src/stores/.

## Scope
- Make the smallest change that solves the request. No drive-by refactors, renames or formatting changes.
- If you notice an unrelated bug, mention it in the summary. Do not fix it.
- Do not add dependencies without asking. Prefer what is already in package.json.
- Do not delete or weaken existing tests to make them pass.
- Before any command that deletes files, rewrites git history or touches a remote, stop and ask.

## When unsure
- Search the repo for an existing helper before writing a new one.
- If a library API is unclear, read its type definitions or docs instead of recalling from memory.
- If the request is ambiguous in a way that changes the design, ask one concise question first.
- Never invent a function, env var or config key. If you cannot find it, say so.
