# Task Checklist — Factor-Monster Card Battler

- [x] Initialize Vite 6 + React 19 + TypeScript 5.7 (strict, no `any`) + Vitest 3 + ESLint 9 flat config
- [x] Build pure zero-dependency math core (`src/core/factorize.ts`)
- [x] Build pure game state machine (`src/core/gameEngine.ts`) with 14 Campaign+Encore bosses, Daily, Endless, and Custom modes
- [x] Implement Web Audio API retro arcade synth (`src/audio/sfx.ts`)
- [x] Build animated SVG `MonsterOrganism`, tactile `PrimeCardHand`, `PokedexDrawer`, `MathPrimerModal`, and `CustomBossBar`
- [x] Build zero-dependency Node 22 HTTP server (`server/index.ts`) with `/api/health`, security headers, and SPA fallback
- [x] Generate real favicon pack (`favicon.svg`, `favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png`) and `og-card.svg`
- [x] Add self-deploy packaging (`Dockerfile`, `docker-compose.yml`, `.dockerignore`, `.gcloudignore`, `scripts/deploy-cloud-run.sh`, CI & Pages workflows)
- [x] Write comprehensive unit tests (`tests/unit/factorize.test.ts`, `tests/unit/gameEngine.test.ts`)
- [x] Write documentation (`README.md`, `LICENSE`, `project.md`, `task.md`, `ACTIVITY_LOG.md`, `AGENTS.md`)
- [x] Run full verification: `npm install`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, and local server `/api/health` smoke test
