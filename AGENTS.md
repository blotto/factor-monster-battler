# AGENTS.md — Contributor & Agent Guidelines

## Engineering Invariants
1. **Strict TypeScript**: Keep `strict: true` and zero `any` types across `src/`, `server/`, and `tests/`.
2. **Pure Domain Core**: `src/core/factorize.ts` and `src/core/gameEngine.ts` must remain 100% pure TypeScript with zero browser/DOM/Node/npm runtime dependencies so they are effortlessly unit-testable.
3. **Golden Atomic Invariant**: Never allow a Prime Attack Card to divide an already-prime number down to `1`.
4. **Zero-Dependency Production Server**: `server/index.ts` must only import Node.js built-ins (`node:*`) and listen on `process.env.PORT || 8080` bound to `0.0.0.0`.
5. **Quality Gates**: Before committing or opening a PR, all of the following must pass with zero warnings/errors:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```
6. **Responsive Design**: Keep zero horizontal overflow across both desktop (`1440×900`) and mobile (`390×844`) viewports.
