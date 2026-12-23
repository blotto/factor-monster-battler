import { describe, expect, it } from 'vitest';
import { getHandPrimesForBoss, isPrime } from '../../src/core/factorize.ts';
import {
  advanceNextBoss,
  buildShareSummary,
  CAMPAIGN_BOSSES,
  createEmptyPokedex,
  createInitialGameState,
  FLAWLESS_BONUS,
  MAX_HEARTS,
  playPrimeCard,
  recordCaptureInPokedex,
  retryCurrentBoss,
  startCustomBoss,
  useHint,
} from '../../src/core/gameEngine.ts';

describe('gameEngine state machine', () => {
  it('defines 14 campaign bosses (10 escalating + 4 Semiprime Encore)', () => {
    expect(CAMPAIGN_BOSSES).toHaveLength(14);
    expect(CAMPAIGN_BOSSES[0]?.value).toBe(36);
    expect(CAMPAIGN_BOSSES[9]?.value).toBe(2520);
    const encore = CAMPAIGN_BOSSES.filter((b) => b.isEncore);
    expect(encore.map((b) => b.value)).toEqual([143, 221, 323, 667]);
    for (const boss of CAMPAIGN_BOSSES) {
      expect(isPrime(boss.value)).toBe(false);
    }
  });

  it('peels rings cleanly, awards streak + flawless bonuses, and captures Golden Atomic without ever dividing to 1', () => {
    // Boss 1 is 36 = 2 * 2 * 3 * 3
    let state = createInitialGameState('campaign');
    expect(state.current).toBe(36);
    expect(state.hearts).toBe(MAX_HEARTS);

    state = playPrimeCard(state, 2);
    expect(state.current).toBe(18);
    expect(state.streak).toBe(1);
    expect(state.score).toBe(100);
    expect(state.status).toBe('fighting');
    expect(state.lastEvent.type).toBe('hit');

    state = playPrimeCard(state, 2);
    expect(state.current).toBe(9);
    expect(state.streak).toBe(2);
    expect(state.score).toBe(300);

    state = playPrimeCard(state, 3);
    expect(state.current).toBe(3);
    expect(isPrime(state.current)).toBe(true);
    expect(state.status).toBe('captured');
    expect(state.lastEvent.type).toBe('capture');
    expect(state.score).toBe(300 + 300 + FLAWLESS_BONUS);
    expect(state.trail).toHaveLength(3);
    expect(state.bossResults).toHaveLength(1);
    expect(state.bossResults[0]?.flawless).toBe(true);

    // Critical guard: playing ÷3 on Golden Atomic 3 MUST be locked and never divide to 1!
    const locked = playPrimeCard(state, 3);
    expect(locked).toBe(state);
    expect(locked.current).toBe(3);

    // Advancing moves to Boss 2 (60) and preserves score + streak while restoring hearts
    const nextBossState = advanceNextBoss(state);
    expect(nextBossState.bossIndex).toBe(1);
    expect(nextBossState.current).toBe(60);
    expect(nextBossState.score).toBe(state.score);
    expect(nextBossState.streak).toBe(3);
    expect(nextBossState.status).toBe('fighting');
  });

  it('handles shield bounce, heart loss, defeat at 0 hearts, and instant retry', () => {
    let state = createInitialGameState('campaign'); // 36
    state = playPrimeCard(state, 2); // 18, streak 1
    expect(state.streak).toBe(1);

    // Invalid division: 18 % 5 !== 0
    state = playPrimeCard(state, 5);
    expect(state.current).toBe(18);
    expect(state.hearts).toBe(2);
    expect(state.streak).toBe(0);
    expect(state.status).toBe('fighting');
    expect(state.lastEvent.type).toBe('bounce');

    state = playPrimeCard(state, 7);
    expect(state.hearts).toBe(1);
    expect(state.status).toBe('fighting');

    state = playPrimeCard(state, 11);
    expect(state.hearts).toBe(0);
    expect(state.status).toBe('defeated');
    expect(state.lastEvent.type).toBe('defeat');

    // Further card plays are locked while defeated
    expect(playPrimeCard(state, 2)).toBe(state);

    // Retry resets boss & hearts cleanly
    const retried = retryCurrentBoss(state);
    expect(retried.current).toBe(36);
    expect(retried.hearts).toBe(MAX_HEARTS);
    expect(retried.status).toBe('fighting');
    expect(retried.trail).toHaveLength(0);
  });

  it('supports hints without breaking state and disables flawless bonus when used', () => {
    let state = createInitialGameState('campaign'); // 36
    state = useHint(state);
    expect(state.activeHint?.prime).toBe(2);
    expect(state.hintsUsedOnBoss).toBe(1);
    expect(state.lastEvent.type).toBe('hint');

    state = playPrimeCard(state, 2);
    expect(state.activeHint).toBeNull();
    state = playPrimeCard(state, 2);
    state = playPrimeCard(state, 3);
    expect(state.status).toBe('captured');
    expect(state.bossResults[0]?.flawless).toBe(false);
  });

  it('validates Custom Boss inputs and ensures 4-wild-prime composite 215,441 is 100% winnable', () => {
    const primeErr = startCustomBoss(997);
    expect(primeErr.ok).toBe(false);

    const tooLarge = startCustomBoss(1_000_001);
    expect(tooLarge.ok).toBe(false);

    const tooSmall = startCustomBoss(3);
    expect(tooSmall.ok).toBe(false);

    // 215,441 = 17 * 19 * 23 * 29
    const launch = startCustomBoss(215441);
    expect(launch.ok).toBe(true);
    if (!launch.ok) return;

    let state = launch.state;
    expect(getHandPrimesForBoss(state.current)).toContain(17);
    state = playPrimeCard(state, 17); // 12,673
    expect(getHandPrimesForBoss(state.current)).toContain(19);
    state = playPrimeCard(state, 19); // 667
    expect(getHandPrimesForBoss(state.current)).toContain(23);
    state = playPrimeCard(state, 23); // 29 (Golden Atomic!)
    expect(state.current).toBe(29);
    expect(state.status).toBe('captured');
  });

  it('completes a deterministic Daily Challenge and generates an emoji share summary', () => {
    let state = createInitialGameState('daily', { dailyDateIso: '2026-12-23' });
    expect(state.bossQueue).toHaveLength(5);

    for (let i = 0; i < 5; i += 1) {
      while (state.status === 'fighting') {
        const hand = getHandPrimesForBoss(state.current);
        const validPrime = hand.find((p) => state.current % p === 0);
        expect(validPrime).toBeDefined();
        state = playPrimeCard(state, validPrime!);
      }
      expect(state.status).toBe('captured');
      state = advanceNextBoss(state);
    }

    expect(state.status).toBe('run_complete');
    expect(state.bossResults).toHaveLength(5);

    const summary = buildShareSummary(state);
    expect(summary).toContain('Daily 2026-12-23');
    expect(summary).toContain('Captured: 5/5');
    expect(summary).toContain('🟡');
  });

  it('tracks Golden Atomic captures in Factor-Dex state accurately', () => {
    let dex = createEmptyPokedex();
    dex = recordCaptureInPokedex(dex, 7, 2520, 7, 3050, '2026-12-23T00:00:00.000Z');
    dex = recordCaptureInPokedex(dex, 7, 210, 3, 900, '2026-12-23T00:01:00.000Z');

    expect(dex.totalBossesDefeated).toBe(2);
    expect(dex.bestStreak).toBe(7);
    expect(dex.highScore).toBe(3050);
    expect(dex.entries[7]?.captures).toBe(2);
    expect(dex.entries[7]?.bestFromBoss).toBe(2520);
  });
});
