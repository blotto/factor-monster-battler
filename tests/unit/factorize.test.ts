import { describe, expect, it } from 'vitest';
import {
  BASE_PRIMES,
  divisorCount,
  factorsOf,
  formatFactorization,
  generateEndlessBoss,
  getDailyChallengeBosses,
  getDivisibilityHint,
  getHandPrimesForBoss,
  getMonsterTier,
  isPrime,
  primeOmega,
} from '../../src/core/factorize.ts';

describe('factorize core math', () => {
  it('factorizes composite numbers with multiplicity in sorted order', () => {
    expect(factorsOf(2520)).toEqual([2, 2, 2, 3, 3, 5, 7]);
    expect(factorsOf(36)).toEqual([2, 2, 3, 3]);
    expect(factorsOf(143)).toEqual([11, 13]);
    expect(factorsOf(667)).toEqual([23, 29]);
    expect(factorsOf(1729)).toEqual([7, 13, 19]);
    expect(factorsOf(999999)).toEqual([3, 3, 3, 7, 11, 13, 37]);
    expect(factorsOf(215441)).toEqual([17, 19, 23, 29]);
  });

  it('handles primes and edge values cleanly', () => {
    expect(factorsOf(2)).toEqual([2]);
    expect(factorsOf(997)).toEqual([997]);
    expect(factorsOf(1)).toEqual([]);
    expect(factorsOf(0)).toEqual([]);
    expect(factorsOf(-12)).toEqual([]);

    expect(isPrime(2)).toBe(true);
    expect(isPrime(3)).toBe(true);
    expect(isPrime(29)).toBe(true);
    expect(isPrime(997)).toBe(true);
    expect(isPrime(1)).toBe(false);
    expect(isPrime(0)).toBe(false);
    expect(isPrime(4)).toBe(false);
    expect(isPrime(143)).toBe(false);
    expect(isPrime(2520)).toBe(false);
  });

  it('computes prime Omega Ω(n) and divisor count d(n) accurately', () => {
    expect(primeOmega(2520)).toBe(7);
    expect(divisorCount(2520)).toBe(48);
    expect(primeOmega(36)).toBe(4);
    expect(divisorCount(36)).toBe(9);
    expect(divisorCount(143)).toBe(4);
    expect(divisorCount(7)).toBe(2);
    expect(divisorCount(1)).toBe(1);
    expect(divisorCount(0)).toBe(0);
  });

  it('formats canonical prime factorizations with superscript exponents', () => {
    expect(formatFactorization(2520)).toBe('2³ × 3² × 5 × 7');
    expect(formatFactorization(36)).toBe('2² × 3²');
    expect(formatFactorization(65536)).toBe('2¹⁶');
    expect(formatFactorization(143)).toBe('11 × 13');
    expect(formatFactorization(29)).toBe('29');
    expect(formatFactorization(1)).toBe('1');
  });

  it('classifies monster tiers accurately', () => {
    expect(getMonsterTier(29).label).toBe('Golden Atomic');
    expect(getMonsterTier(143).label).toBe('Semiprime Enigma');
    expect(getMonsterTier(667).label).toBe('Semiprime Enigma');
    expect(getMonsterTier(2520).label).toBe('Mega-Boss');
    expect(getMonsterTier(360).label).toBe('Highly Composite');
    expect(getMonsterTier(18).label).toBe('Scout');
  });

  it('gives accurate educational mental-math divisibility hints', () => {
    const h2 = getDivisibilityHint(36);
    expect(h2.prime).toBe(2);
    expect(h2.rule).toMatch(/even/i);

    const h3 = getDivisibilityHint(27);
    expect(h3.prime).toBe(3);
    expect(h3.rule).toMatch(/sum to 9/i);

    const h5 = getDivisibilityHint(35);
    expect(h5.prime).toBe(5);
    expect(h5.rule).toMatch(/0 or 5/i);

    const h7 = getDivisibilityHint(77);
    expect(h7.prime).toBe(7);
    expect(h7.rule).toMatch(/7/);

    const h11 = getDivisibilityHint(143);
    expect(h11.prime).toBe(11);
    expect(h11.rule).toMatch(/11/);

    const h13 = getDivisibilityHint(221);
    expect(h13.prime).toBe(13);
    expect(h13.rule).toMatch(/13/);

    const hWild = getDivisibilityHint(667);
    expect(hWild.prime).toBe(23);
    expect(hWild.rule).toMatch(/Wild Prime/i);
  });

  it('builds playable Prime Attack Hands with dynamic Wild Prime cards (up to 3 wilds)', () => {
    expect(getHandPrimesForBoss(2520)).toEqual([...BASE_PRIMES]);
    expect(getHandPrimesForBoss(221)).toEqual([...BASE_PRIMES, 17]);
    expect(getHandPrimesForBoss(667)).toEqual([...BASE_PRIMES, 23, 29]);

    // 4 distinct wild primes (17 * 19 * 23 * 29 = 215,441): capped at 3 wild cards, still 100% winnable!
    const hand215441 = getHandPrimesForBoss(215441);
    expect(hand215441).toEqual([...BASE_PRIMES, 17, 19, 23]);
    expect(hand215441.length).toBe(9);
  });

  it('generates deterministic escalating Daily Challenge bosses per ISO date', () => {
    const runA = getDailyChallengeBosses('2026-12-23');
    const runB = getDailyChallengeBosses('2026-12-23');
    const otherDay = getDailyChallengeBosses('2026-12-24');

    expect(runA).toEqual(runB);
    expect(runA).toHaveLength(5);
    expect(new Set(runA).size).toBe(5);
    for (const bossVal of runA) {
      expect(isPrime(bossVal)).toBe(false);
      expect(bossVal).toBeGreaterThanOrEqual(24);
    }
    expect(runA).not.toEqual(otherDay);
  });

  it('generates valid composite bosses for Endless Arena rounds', () => {
    for (let round = 1; round <= 14; round += 1) {
      const bossVal = generateEndlessBoss(round, () => 0.42);
      expect(Number.isInteger(bossVal)).toBe(true);
      expect(isPrime(bossVal)).toBe(false);
      expect(bossVal).toBeGreaterThanOrEqual(12);
      expect(bossVal).toBeLessThanOrEqual(1_000_000);
    }
  });
});
