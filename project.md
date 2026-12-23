# Factor-Monster Card Battler — Project Overview

## Mission
Deliver a standalone, open-source, self-deployable tactical math card-battler web game inspired by Prime Studio's Prime Factorization Organisms exhibit.

## Architecture
- **Pure Zero-Dependency Math & Game Core (`src/core/`)**:
  - `factorize.ts`: Prime factorization (`factorsOf`), deterministic primality (`isPrime`), prime Omega (`primeOmega`), divisor count (`divisorCount`), superscript formatter (`formatFactorization`), monster tier classification, educational divisibility hints, dynamic wild-card hand construction, and seeded Daily/Endless boss generators.
  - `gameEngine.ts`: Immutable state machine supporting `campaign` (10 escalating bosses + 4 Semiprime Encore bosses), `daily` (5 deterministic date-seeded bosses), `endless`, and `custom` (`4`–`1,000,000`) modes, streak/flawless scoring, Golden Atomic capture lock, emoji share cards, and Factor-Dex record helpers.
- **Zero-Asset Audio & Visuals**:
  - `src/audio/sfx.ts`: Web Audio API harmonic synthesizer with mute persistence.
  - `src/components/MonsterOrganism.tsx`: Live animated `300×300` SVG Prime Factorization Organism with `Ω(n)` concentric rings, orbital nodes, recoil/bounce effects, and Golden Atomic transformation.
- **Zero-Dependency Production Server (`server/index.ts`)**:
  - Node 22 built-in `node:http` serving `dist/`, `/api/health`, strict security headers, path-traversal protection, and SPA fallback on `PORT || 8080`.
- **Self-Deployment Packaging**:
  - Multi-stage non-root `Dockerfile`, `docker-compose.yml`, `.gcloudignore`, `scripts/deploy-cloud-run.sh`, `.github/workflows/ci.yml`, and `.github/workflows/pages.yml`.
