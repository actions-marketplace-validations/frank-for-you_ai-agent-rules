<!-- CONVENTIONS.typescript.md: alternative Aider conventions for a TypeScript/Node project. Guide: https://store.frankfor.you/guides/aider-conventions-examples.html -->

# Conventions

## Stack
- Node 22, TypeScript (strict), Express, Vitest, pnpm. Use pnpm, never npm or yarn.

## Style
- ES modules with named exports. No default exports except config files.
- No `any`; use `unknown` and narrow. Do not silence errors with `@ts-ignore`.
- Validate all external input with zod at the boundary.
- async/await only; no raw promise chains.

## Structure
- src/routes/ for HTTP, src/services/ for logic, src/lib/ for shared helpers.
- Keep files under about 300 lines; split when larger.

## Tests
- Vitest, colocated as *.test.ts. New logic needs a test; bug fixes need a regression test.
- Do not weaken or delete assertions to make a test pass.

## Boundaries
- Do not edit pnpm-lock.yaml by hand or touch the dist/ folder.
- Ask before adding a dependency.
