export const BASE_PRIMES = [2, 3, 5, 7, 11, 13] as const;
export const MAX_CUSTOM_BOSS = 1_000_000;
export const MIN_CUSTOM_BOSS = 4;

export type MonsterTierId =
  | 'golden-atomic'
  | 'semiprime-enigma'
  | 'mega-boss'
  | 'highly-composite'
  | 'titan'
  | 'brute'
  | 'scout';

export interface MonsterTier {
  id: MonsterTierId;
  label: string;
  description: string;
}

export interface DivisibilityHint {
  prime: number;
  rule: string;
}

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

const HIGHLY_COMPOSITE_NOTABLES = new Set<number>([
  12, 24, 36, 48, 60, 120, 180, 240, 360, 720, 840, 1260, 1680, 2520, 5040, 7560, 10080,
]);

function toSuperscript(exp: number): string {
  return String(exp)
    .split('')
    .map((digit) => SUPERSCRIPTS[digit] ?? digit)
    .join('');
}

/**
 * Returns the sorted prime factorization of a positive integer n >= 2 with multiplicity.
 * Example: factorsOf(2520) -> [2, 2, 2, 3, 3, 5, 7].
 */
export function factorsOf(n: number): number[] {
  if (!Number.isInteger(n) || n < 2) {
    return [];
  }

  const factors: number[] = [];
  let remaining = n;

  while (remaining % 2 === 0) {
    factors.push(2);
    remaining = Math.floor(remaining / 2);
  }

  let candidate = 3;
  while (candidate * candidate <= remaining) {
    while (remaining % candidate === 0) {
      factors.push(candidate);
      remaining = Math.floor(remaining / candidate);
    }
    candidate += 2;
  }

  if (remaining > 1) {
    factors.push(remaining);
  }

  return factors;
}

/**
 * Deterministic primality test for integers.
 */
export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) {
    return false;
  }
  if (n === 2 || n === 3) {
    return true;
  }
  if (n % 2 === 0 || n % 3 === 0) {
    return false;
  }
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) {
      return false;
    }
  }
  return true;
}

/**
 * Number of prime factors counted with multiplicity: Ω(n).
 */
export function primeOmega(n: number): number {
  return factorsOf(n).length;
}

/**
 * Total positive divisor count: d(n) = Π(e_i + 1).
 */
export function divisorCount(n: number): number {
  if (!Number.isInteger(n) || n < 1) {
    return 0;
  }
  if (n === 1) {
    return 1;
  }

  const factors = factorsOf(n);
  let total = 1;
  let run = 1;
  for (let i = 1; i <= factors.length; i += 1) {
    if (i < factors.length && factors[i] === factors[i - 1]) {
      run += 1;
    } else {
      total *= run + 1;
      run = 1;
    }
  }
  return total;
}

/**
 * Formats an integer's prime factorization using superscript exponents.
 * Example: formatFactorization(2520) -> "2³ × 3² × 5 × 7".
 */
export function formatFactorization(n: number): string {
  if (!Number.isInteger(n) || n < 1) {
    return String(n);
  }
  if (n === 1) {
    return '1';
  }

  const factors = factorsOf(n);
  const parts: string[] = [];
  let i = 0;

  while (i < factors.length) {
    const prime = factors[i];
    if (prime === undefined) {
      break;
    }
    let count = 1;
    while (i + count < factors.length && factors[i + count] === prime) {
      count += 1;
    }
    parts.push(count > 1 ? `${prime}${toSuperscript(count)}` : `${prime}`);
    i += count;
  }

  return parts.join(' × ');
}

/**
 * Classifies an integer into a tactical monster tier based on its factorization structure.
 */
export function getMonsterTier(n: number): MonsterTier {
  if (isPrime(n)) {
    return {
      id: 'golden-atomic',
      label: 'Golden Atomic',
      description: 'Indivisible prime core — radiant and ready for capture.',
    };
  }

  const factors = factorsOf(n);
  const omega = factors.length;
  const divisors = divisorCount(n);
  const smallest = factors[0] ?? 2;

  if (omega === 2 && smallest >= 7) {
    return {
      id: 'semiprime-enigma',
      label: 'Semiprime Enigma',
      description: 'Hardened twin-prime shell resistant to small-factor probes.',
    };
  }

  if (n >= 2000 && (omega >= 6 || divisors >= 32)) {
    return {
      id: 'mega-boss',
      label: 'Mega-Boss',
      description: 'Colossal multi-ringed composite apex predator.',
    };
  }

  if (HIGHLY_COMPOSITE_NOTABLES.has(n) || divisors >= 20) {
    return {
      id: 'highly-composite',
      label: 'Highly Composite',
      description: 'Dense divisor lattice brimming with overlapping prime shields.',
    };
  }

  if (omega >= 5 || n >= 500) {
    return {
      id: 'titan',
      label: 'Titan',
      description: 'Heavy multi-layered organism with deep prime armor.',
    };
  }

  if (omega >= 4 || n >= 100) {
    return {
      id: 'brute',
      label: 'Brute',
      description: 'Sturdy composite bruiser with layered geometric rings.',
    };
  }

  return {
    id: 'scout',
    label: 'Scout',
    description: 'Agile low-ring composite — ideal for building combo streaks.',
  };
}

function sumDigits(n: number): number {
  return String(Math.abs(n))
    .split('')
    .reduce((acc, ch) => acc + Number(ch), 0);
}

function alternatingDigitSum(n: number): number {
  return String(Math.abs(n))
    .split('')
    .reduce((acc, ch, idx) => acc + (idx % 2 === 0 ? Number(ch) : -Number(ch)), 0);
}

/**
 * Returns an educational mental-math divisibility clue for a valid prime factor of n
 * without dumping the full prime factorization.
 */
export function getDivisibilityHint(n: number): DivisibilityHint {
  if (isPrime(n)) {
    return {
      prime: n,
      rule: `${n.toLocaleString()} is already a Golden Atomic prime — no more shields to peel!`,
    };
  }

  const factors = factorsOf(n);
  const smallest = factors[0] ?? 2;

  if (smallest === 2) {
    const lastDigit = n % 10;
    return {
      prime: 2,
      rule: `Ends in an even digit (${lastDigit}) → try ÷2.`,
    };
  }

  if (smallest === 3) {
    const digitTotal = sumDigits(n);
    return {
      prime: 3,
      rule: `Digits sum to ${digitTotal} (a multiple of 3) → try ÷3.`,
    };
  }

  if (smallest === 5) {
    const lastDigit = n % 10;
    return {
      prime: 5,
      rule: `Ends in ${lastDigit} (0 or 5) → try ÷5.`,
    };
  }

  if (smallest === 7) {
    const lastDigit = n % 10;
    const prefix = Math.floor(n / 10);
    const diff = prefix - 2 * lastDigit;
    return {
      prime: 7,
      rule: `Subtract 2× the last digit (${prefix} − ${2 * lastDigit} = ${diff}, a multiple of 7) — try testing 7!`,
    };
  }

  if (smallest === 11) {
    const alt = alternatingDigitSum(n);
    return {
      prime: 11,
      rule: `Alternating digit sum is ${alt} (a multiple of 11) — try testing 11!`,
    };
  }

  if (smallest === 13) {
    const lastDigit = n % 10;
    const prefix = Math.floor(n / 10);
    const check = prefix + 4 * lastDigit;
    return {
      prime: 13,
      rule: `Add 4× the last digit (${prefix} + ${4 * lastDigit} = ${check}, a multiple of 13) — try testing 13!`,
    };
  }

  const approxRoot = Math.round(Math.sqrt(n));
  return {
    prime: smallest,
    rule: `Immune to 2, 3, 5, 7, 11, and 13 — inspect your glowing Wild Prime cards (note √${n.toLocaleString()} ≈ ${approxRoot.toLocaleString()}).`,
  };
}

/**
 * Builds the playable Prime Attack Card hand for any boss value.
 * Always includes [2, 3, 5, 7, 11, 13] and appends up to 3 sorted unique Wild Prime factors > 13.
 * Because 17 × 19 × 23 × 29 = 215,441 and 17 × 19 × 23 × 29 × 31 > 1,000,000, taking the
 * smallest 3 wild primes guarantees every composite up to 1,000,000 is 100% winnable down to
 * its Golden Atomic prime core!
 */
export function getHandPrimesForBoss(n: number): number[] {
  const factors = factorsOf(n);
  const wildSet = new Set<number>();

  for (const factor of factors) {
    if (factor > 13) {
      wildSet.add(factor);
    }
  }

  const wildPrimes = Array.from(wildSet)
    .sort((a, b) => a - b)
    .slice(0, 3);

  return [...BASE_PRIMES, ...wildPrimes];
}

/**
 * Deterministic 32-bit FNV-1a hash + Mulberry32 PRNG for Daily Challenge seeding.
 */
export function createSeededRng(seedText: string): () => number {
  let hash = 2166136261 >>> 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }

  let state = hash || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickFrom<T>(items: readonly T[], rng: () => number): T {
  const index = Math.floor(rng() * items.length);
  const picked = items[index];
  if (picked === undefined) {
    return items[0] as T;
  }
  return picked;
}

function buildCompositeFromPool(
  pool: readonly number[],
  minFactors: number,
  maxFactors: number,
  minValue: number,
  maxValue: number,
  used: Set<number>,
  rng: () => number,
  fallback: number,
): number {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const count = minFactors + Math.floor(rng() * (maxFactors - minFactors + 1));
    let product = 1;
    let valid = true;

    for (let i = 0; i < count; i += 1) {
      const p = pickFrom(pool, rng);
      if (product * p > maxValue) {
        valid = false;
        break;
      }
      product *= p;
    }

    if (valid && product >= minValue && !isPrime(product) && !used.has(product)) {
      used.add(product);
      return product;
    }
  }

  let candidate = fallback;
  while (used.has(candidate) || isPrime(candidate)) {
    candidate += 6;
  }
  used.add(candidate);
  return candidate;
}

/**
 * Generates 5 deterministic escalating composite bosses for a given ISO date (YYYY-MM-DD).
 */
export function getDailyChallengeBosses(dateIso: string): number[] {
  const normalizedDate = dateIso.trim() || '2026-01-01';
  const rng = createSeededRng(`factor-monster-daily:${normalizedDate}`);
  const used = new Set<number>();

  const boss1 = buildCompositeFromPool([2, 2, 3, 3, 5, 7], 3, 4, 24, 96, used, rng, 48);
  const boss2 = buildCompositeFromPool([2, 3, 3, 5, 7, 11], 3, 5, 90, 280, used, rng, 180);
  const boss3 = buildCompositeFromPool([7, 11, 13, 17, 19, 23], 2, 2, 121, 529, used, rng, 247);
  const boss4 = buildCompositeFromPool([2, 2, 3, 5, 7, 11, 13], 4, 6, 360, 1400, used, rng, 660);
  const boss5 = buildCompositeFromPool(
    [2, 2, 2, 3, 3, 5, 7, 11, 13],
    6,
    8,
    1200,
    5040,
    used,
    rng,
    2520,
  );

  return [boss1, boss2, boss3, boss4, boss5];
}

/**
 * Generates a scaling composite boss for Endless Arena rounds (1-indexed).
 */
export function generateEndlessBoss(round: number, rng: () => number = Math.random): number {
  const safeRound = Math.max(1, Math.floor(round));
  const used = new Set<number>();

  if (safeRound <= 2) {
    return buildCompositeFromPool([2, 2, 3, 3, 5, 7], 3, 4, 24, 120, used, rng, 60);
  }
  if (safeRound <= 5) {
    return buildCompositeFromPool([2, 3, 5, 7, 11, 13], 3, 5, 100, 480, used, rng, 210);
  }
  if (safeRound % 4 === 0) {
    // Every 4th round throws a Semiprime Enigma curveball!
    const enigmaPool = safeRound < 12 ? [11, 13, 17, 19, 23, 29] : [17, 19, 23, 29, 31, 37, 41];
    return buildCompositeFromPool(enigmaPool, 2, 2, 143, 2000, used, rng, 323);
  }
  if (safeRound <= 10) {
    return buildCompositeFromPool([2, 2, 3, 5, 7, 11, 13, 17], 4, 6, 420, 3000, used, rng, 1260);
  }
  return buildCompositeFromPool(
    [2, 2, 3, 3, 5, 7, 11, 13, 17, 19, 23],
    5,
    8,
    1500,
    Math.min(MAX_CUSTOM_BOSS, 10_000 + safeRound * 2500),
    used,
    rng,
    4620,
  );
}

/**
 * Returns today's date as YYYY-MM-DD in local time.
 */
export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
