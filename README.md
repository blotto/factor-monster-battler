# Factor-Monster Card Battler

A 100% browser-based tactical math card-battler inspired by [Prime Studio's Prime Factorization Organisms](https://prime-studio-523750734001.us-east1.run.app/build/factor-monster-card-battler) exhibit — zero printing, zero external media, and ready to fork and self-deploy anywhere.

![Factor-Monster Card Battler preview](public/og-card.svg)

## What It Is

Every composite boss (`36` up to Mega-Boss `2,520`, Daily Challenge bosses, Endless Arena waves, and any Custom Boss up to `1,000,000`) is rendered live as a pulsing geometric **Prime Factorization Organism** whose concentric shield rings equal its prime-factor depth **Ω(n)**.

Play **Prime Attack Cards** (`÷2`, `÷3`, `÷5`, `÷7`, `÷11`, `÷13`, plus dynamic glowing **WILD ÷p** cards whenever a composite carries larger prime factors) to peel off shield rings in real time until only a single radiant **Golden Atomic** prime remains — automatically captured into your persistent **Atomic Factor-Dex**.

- **Zero external audio or image assets**: Retro harmonic Web Audio API synthesizer + live geometric SVG rendering.
- **Educational mental-math hints**: Divisibility scanner clues teach digit-sum, parity, alternating-sum, and square-root intuition rather than dumping the answer.
- **Golden Atomic guard**: Cards lock automatically once a prime core is exposed — you never divide down to `1`.

---

## Game Modes & Controls

### Modes
1. **Campaign (14 Bosses)**: 10 escalating composite classics (`36`, `60`, `120`, `210`, `360`, `720`, `840`, `1260`, `2310`, `2520`) followed by 4 **Semiprime Encore** bosses (`143`, `221`, `323`, `667`).
2. **Daily Challenge**: 5 deterministic escalating bosses seeded by today's date (`YYYY-MM-DD`). Finish all 5 to copy an **Emoji Victory Card** to your clipboard.
3. **Endless Arena**: Infinite scaling composite waves with Semiprime Enigma curveballs every 4th round.
4. **Custom Boss Lab**: Enter any composite integer from `4` to `1,000,000` (with presets like `1,729`, `65,536`, and `215,441`!). Dynamic Wild Prime cards guarantee every composite up to `1,000,000` is 100% winnable.

### Controls
- **Click / Tap** any Prime Attack Card to fire.
- **Keyboard shortcuts**:
  - `1`–`9`: Play the corresponding card in your hand
  - `H`: Scan a mental-math divisibility hint
  - `Enter`: Advance to the next boss (when captured) or Retry Boss (when defeated)
  - `M`: Toggle Web Audio SFX mute
  - `Escape`: Close open drawers/modals

---

## Quick Start (Local Dev)

**Requirements:** Node.js `22+` and `npm`.

```bash
git clone https://github.com/blotto/factor-monster-battler.git
cd factor-monster-battler
npm install
npm run dev
```

Open the local Vite URL printed in your terminal (default `http://localhost:5173`).

### Full Local Verification

```bash
npm run lint       # ESLint 9 flat config (--max-warnings=0)
npm run typecheck  # Strict TypeScript check (client + tests + server)
npm test           # Vitest unit tests
npm run build      # Builds dist/ (Vite) and dist-server/ (Node 22 HTTP server)
npm start          # Runs production Node server on http://0.0.0.0:8080
```

Verify the health endpoint when running `npm start`:

```bash
curl http://127.0.0.1:8080/api/health
# {"ok":true,"service":"factor-monster-battler","version":"1.0.0"}
```

---

## Self-Deploy Options

### 1. Google Cloud Run (One-Command Script)

Requires the [Google Cloud CLI (`gcloud`)](https://cloud.google.com/sdk/docs/install) authenticated against your GCP project:

```bash
./scripts/deploy-cloud-run.sh <GCP_PROJECT_ID> [REGION=us-east1] [SERVICE_NAME=factor-monster-battler]
```

Example:

```bash
./scripts/deploy-cloud-run.sh my-gcp-project us-east1 factor-monster-battler
```

### 2. Docker & Docker Compose

Run locally or on any container host (Fly.io, Railway, Render, Cloud Run, Kubernetes):

```bash
# One-command local container
docker compose up --build

# Or build & run directly
docker build -t factor-monster-battler .
docker run --rm -p 8080:8080 factor-monster-battler
```

The production image is a minimal multi-stage non-root (`USER node`) Node 22 Alpine container with **zero runtime npm dependencies** and a built-in `HEALTHCHECK` against `/api/health`.

### 3. Static Hosts (GitHub Pages, Vercel, Netlify, Cloudflare Pages)

The entire game runs client-side with zero backend state requirements!

- **GitHub Pages**: Enable Pages (`Settings → Pages → Source: GitHub Actions`) and trigger the included `.github/workflows/pages.yml` workflow (`workflow_dispatch`). It automatically sets `VITE_BASE_PATH=/<repo-name>/`.
- **Vercel / Netlify / Cloudflare Pages**: Connect your fork with build command `npm run build:client` and publish directory `dist`.

---

## The Math Behind It

- **Prime Omega `Ω(n)`**: The total number of prime factors of `n` counted with multiplicity. Each active shield ring around a boss corresponds to one prime factor. For Mega-Boss `2,520 = 2³ × 3² × 5 × 7`, `Ω(2520) = 3 + 2 + 1 + 1 = 7` rings.
- **Divisor Count `d(n)`**: If `n = p₁^e₁ · p₂^e₂ · … · pₖ^eₖ`, then `d(n) = (e₁ + 1)(e₂ + 1)…(eₖ + 1)`. For `2,520`, `d(2520) = 4 × 3 × 2 × 2 = 48` positive divisors — making `2,520` a classic **Highly Composite** number (and the least common multiple of `1` through `10`).
- **Golden Atomics**: By the Fundamental Theorem of Arithmetic, no matter what order you peel off the prime factors of a composite number, you always end up with a unique multiset of primes and finish on an indivisible prime nucleus — a **Golden Atomic**.
- **Wild Prime Guarantee**: Since `17 × 19 × 23 × 29 = 215,441` and `17 × 19 × 23 × 29 × 31 = 6,678,671 > 1,000,000`, dynamically appending up to 3 wild prime factors `> 13` guarantees every composite integer `4 ≤ n ≤ 1,000,000` can be reduced all the way to its Golden Atomic core.

---

## License

MIT — see [LICENSE](LICENSE).
