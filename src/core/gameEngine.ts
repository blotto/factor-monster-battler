import {
  MAX_CUSTOM_BOSS,
  MIN_CUSTOM_BOSS,
  type DivisibilityHint,
  generateEndlessBoss,
  getDailyChallengeBosses,
  getDivisibilityHint,
  getMonsterTier,
  getTodayIsoDate,
  isPrime,
} from './factorize.ts';

export type GameMode = 'campaign' | 'daily' | 'endless' | 'custom';
export type BattleStatus = 'fighting' | 'captured' | 'defeated' | 'run_complete';
export type BattleEventType = 'idle' | 'hit' | 'bounce' | 'capture' | 'defeat' | 'hint';

export const MAX_HEARTS = 3;
export const FLAWLESS_BONUS = 250;

export interface BossSpec {
  id: string;
  value: number;
  name: string;
  title: string;
  isEncore?: boolean;
}

export interface FactorStep {
  from: number;
  prime: number;
  to: number;
}

export interface BossResult {
  bossValue: number;
  bossName: string;
  capturedPrime: number;
  heartsLeft: number;
  flawless: boolean;
  hintsUsed: number;
  steps: number;
}

export interface BattleEvent {
  type: BattleEventType;
  prime?: number;
  pointsAwarded?: number;
  flawlessBonus?: number;
  message: string;
  seq: number;
}

export interface GameState {
  mode: GameMode;
  bossQueue: BossSpec[];
  bossIndex: number;
  round: number;
  boss: BossSpec;
  current: number;
  hearts: number;
  maxHearts: number;
  score: number;
  streak: number;
  bestRunStreak: number;
  mistakesOnBoss: number;
  hintsUsedOnBoss: number;
  activeHint: DivisibilityHint | null;
  trail: FactorStep[];
  status: BattleStatus;
  lastEvent: BattleEvent;
  dailyDateIso: string;
  bossResults: BossResult[];
}

export interface PokedexEntry {
  prime: number;
  captures: number;
  firstCapturedAt: string;
  bestFromBoss: number;
}

export interface PokedexState {
  entries: Record<number, PokedexEntry>;
  totalBossesDefeated: number;
  bestStreak: number;
  highScore: number;
}

export const CAMPAIGN_BOSSES: readonly BossSpec[] = [
  {
    id: 'campaign-1',
    value: 36,
    name: 'Hexasquare Scout',
    title: 'Four-Ring Courtyard Sentinel',
  },
  {
    id: 'campaign-2',
    value: 60,
    name: 'Chronos Weaver',
    title: 'Babylonian Timekeeper',
  },
  {
    id: 'campaign-3',
    value: 120,
    name: 'Factorial Sentinel',
    title: 'Keeper of Five-Factorial (5!)',
  },
  {
    id: 'campaign-4',
    value: 210,
    name: 'Primorial Warden',
    title: 'Four-Prime Harmonic Beast (2·3·5·7)',
  },
  {
    id: 'campaign-5',
    value: 360,
    name: 'Compass Leviathan',
    title: 'Full-Circle Geometric Titan',
  },
  {
    id: 'campaign-6',
    value: 720,
    name: 'Hexa-Factorial Colossus',
    title: 'Six-Ring Armored Dreadnought (6!)',
  },
  {
    id: 'campaign-7',
    value: 840,
    name: 'Octa-Divisor Wyrm',
    title: 'Thirty-Two-Path Labyrinth Guard',
  },
  {
    id: 'campaign-8',
    value: 1260,
    name: 'Prism Monarch',
    title: 'Twin-Three Spectral Sovereign',
  },
  {
    id: 'campaign-9',
    value: 2310,
    name: 'Primorial Sovereign',
    title: 'Five-Prime Apex Chimera (2·3·5·7·11)',
  },
  {
    id: 'campaign-10',
    value: 2520,
    name: 'The Universal Leviathan',
    title: 'Mega-Boss Divisible by Every Integer 1–10',
  },
  // 4 Semiprime Encore Bosses
  {
    id: 'encore-1',
    value: 143,
    name: 'Twin-Prime Phantom',
    title: 'Semiprime Encore I · Twin-Shell Specter',
    isEncore: true,
  },
  {
    id: 'encore-2',
    value: 221,
    name: 'Obsidian Semiprime',
    title: 'Semiprime Encore II · Wild-Card Duelist',
    isEncore: true,
  },
  {
    id: 'encore-3',
    value: 323,
    name: 'Cipher Chimera',
    title: 'Semiprime Encore III · Twin-Wild Mirage',
    isEncore: true,
  },
  {
    id: 'encore-4',
    value: 667,
    name: 'Cryptographic Sphinx',
    title: 'Semiprime Encore IV · Grand Vault Guardian',
    isEncore: true,
  },
] as const;

const DAILY_BOSS_TITLES = [
  'Daily Encounter I · Warmup Shell',
  'Daily Encounter II · Factor Skirmish',
  'Daily Encounter III · Semiprime Curveball',
  'Daily Encounter IV · Armored Titan',
  'Daily Encounter V · Daily Apex Mega-Boss',
] as const;

export function createBossSpec(value: number, prefix: string, titleOverride?: string): BossSpec {
  const tier = getMonsterTier(value);
  return {
    id: `${prefix}-${value}`,
    value,
    name: `${tier.label} #${value.toLocaleString()}`,
    title: titleOverride ?? tier.description,
  };
}

export interface InitialStateOptions {
  dailyDateIso?: string;
  customNumber?: number;
  rng?: () => number;
}

export function createInitialGameState(
  mode: GameMode = 'campaign',
  options: InitialStateOptions = {},
): GameState {
  const dailyDateIso = options.dailyDateIso ?? getTodayIsoDate();
  let bossQueue: BossSpec[];

  if (mode === 'campaign') {
    bossQueue = [...CAMPAIGN_BOSSES];
  } else if (mode === 'daily') {
    const dailyValues = getDailyChallengeBosses(dailyDateIso);
    bossQueue = dailyValues.map((val, idx) =>
      createBossSpec(val, `daily-${dailyDateIso}-${idx + 1}`, DAILY_BOSS_TITLES[idx]),
    );
  } else if (mode === 'endless') {
    const firstEndless = generateEndlessBoss(1, options.rng);
    bossQueue = [createBossSpec(firstEndless, 'endless-1', 'Endless Arena · Round 1')];
  } else {
    const customVal = options.customNumber ?? 420;
    bossQueue = [createBossSpec(customVal, 'custom', 'Custom Lab Specimen')];
  }

  const firstBoss = bossQueue[0] ?? CAMPAIGN_BOSSES[0]!;

  return {
    mode,
    bossQueue,
    bossIndex: 0,
    round: 1,
    boss: firstBoss,
    current: firstBoss.value,
    hearts: MAX_HEARTS,
    maxHearts: MAX_HEARTS,
    score: 0,
    streak: 0,
    bestRunStreak: 0,
    mistakesOnBoss: 0,
    hintsUsedOnBoss: 0,
    activeHint: null,
    trail: [],
    status: 'fighting',
    lastEvent: {
      type: 'idle',
      message: `A wild ${firstBoss.name} (${firstBoss.value.toLocaleString()}) materialized! Play a Prime Attack Card to peel its rings.`,
      seq: 0,
    },
    dailyDateIso,
    bossResults: [],
  };
}

/**
 * Plays a Prime Attack Card (÷prime) against the current boss organism.
 * Guard: never divides once a Golden Atomic prime is already exposed (never divides to 1!).
 */
export function playPrimeCard(state: GameState, prime: number): GameState {
  if (state.status !== 'fighting') {
    return state;
  }

  // Hard guard: once Golden Atomic is exposed, cards are locked until advancing.
  if (isPrime(state.current)) {
    return state;
  }

  if (!Number.isInteger(prime) || prime < 2 || !isPrime(prime)) {
    return state;
  }

  const nextSeq = state.lastEvent.seq + 1;

  if (state.current % prime === 0) {
    const nextValue = Math.floor(state.current / prime);
    // Safety guard: never divide down to 1.
    if (nextValue < 2) {
      return state;
    }

    const nextStreak = state.streak + 1;
    const bestRunStreak = Math.max(state.bestRunStreak, nextStreak);
    const basePoints = 100 * nextStreak;
    const nextTrail: FactorStep[] = [
      ...state.trail,
      { from: state.current, prime, to: nextValue },
    ];

    if (isPrime(nextValue)) {
      const flawless = state.mistakesOnBoss === 0 && state.hintsUsedOnBoss === 0;
      const flawlessBonus = flawless ? FLAWLESS_BONUS : 0;
      const totalAwarded = basePoints + flawlessBonus;

      const bossResult: BossResult = {
        bossValue: state.boss.value,
        bossName: state.boss.name,
        capturedPrime: nextValue,
        heartsLeft: state.hearts,
        flawless,
        hintsUsed: state.hintsUsedOnBoss,
        steps: nextTrail.length,
      };

      return {
        ...state,
        current: nextValue,
        score: state.score + totalAwarded,
        streak: nextStreak,
        bestRunStreak,
        activeHint: null,
        trail: nextTrail,
        status: 'captured',
        bossResults: [...state.bossResults, bossResult],
        lastEvent: {
          type: 'capture',
          prime,
          pointsAwarded: totalAwarded,
          flawlessBonus,
          message: flawless
            ? `Golden Atomic ${nextValue.toLocaleString()} exposed & captured! +${totalAwarded.toLocaleString()} pts (incl. +${FLAWLESS_BONUS} Flawless bonus)!`
            : `Golden Atomic ${nextValue.toLocaleString()} exposed & captured! +${totalAwarded.toLocaleString()} pts!`,
          seq: nextSeq,
        },
      };
    }

    return {
      ...state,
      current: nextValue,
      score: state.score + basePoints,
      streak: nextStreak,
      bestRunStreak,
      activeHint: null,
      trail: nextTrail,
      status: 'fighting',
      lastEvent: {
        type: 'hit',
        prime,
        pointsAwarded: basePoints,
        message: `Direct hit! ${state.current.toLocaleString()} ÷ ${prime} = ${nextValue.toLocaleString()} (+${basePoints.toLocaleString()} pts · ${nextStreak}× streak)`,
        seq: nextSeq,
      },
    };
  }

  // Invalid division: shield bounce!
  const nextHearts = Math.max(0, state.hearts - 1);
  const nextMistakes = state.mistakesOnBoss + 1;

  if (nextHearts === 0) {
    return {
      ...state,
      hearts: 0,
      streak: 0,
      mistakesOnBoss: nextMistakes,
      status: 'defeated',
      lastEvent: {
        type: 'defeat',
        prime,
        message: `Shield bounce! ${state.current.toLocaleString()} is not divisible by ${prime}. Your shields broke — retry the boss!`,
        seq: nextSeq,
      },
    };
  }

  return {
    ...state,
    hearts: nextHearts,
    streak: 0,
    mistakesOnBoss: nextMistakes,
    status: 'fighting',
    lastEvent: {
      type: 'bounce',
      prime,
      message: `Clang! ${prime} bounced off ${state.current.toLocaleString()}'s shield. Streak reset (${nextHearts}/${state.maxHearts} hearts left).`,
      seq: nextSeq,
    },
  };
}

/**
 * Uses an educational mental-math divisibility hint for the current composite.
 */
export function useHint(state: GameState): GameState {
  if (state.status !== 'fighting' || isPrime(state.current)) {
    return state;
  }

  const hint = getDivisibilityHint(state.current);
  const nextSeq = state.lastEvent.seq + 1;

  return {
    ...state,
    hintsUsedOnBoss: state.hintsUsedOnBoss + 1,
    activeHint: hint,
    lastEvent: {
      type: 'hint',
      prime: hint.prime,
      message: `Scanner clue: ${hint.rule}`,
      seq: nextSeq,
    },
  };
}

/**
 * Retries the current boss from full value and 3 hearts while keeping run progress.
 */
export function retryCurrentBoss(state: GameState): GameState {
  const nextSeq = state.lastEvent.seq + 1;
  return {
    ...state,
    current: state.boss.value,
    hearts: state.maxHearts,
    streak: 0,
    mistakesOnBoss: 0,
    hintsUsedOnBoss: 0,
    activeHint: null,
    trail: [],
    status: 'fighting',
    lastEvent: {
      type: 'idle',
      message: `Rematch! ${state.boss.name} (${state.boss.value.toLocaleString()}) reformed its rings.`,
      seq: nextSeq,
    },
  };
}

/**
 * Advances to the next boss after capturing a Golden Atomic prime.
 */
export function advanceNextBoss(state: GameState, rng?: () => number): GameState {
  if (state.status !== 'captured') {
    return state;
  }

  const nextSeq = state.lastEvent.seq + 1;

  if (state.mode === 'endless') {
    const nextRound = state.round + 1;
    const nextValue = generateEndlessBoss(nextRound, rng);
    const nextBoss = createBossSpec(
      nextValue,
      `endless-${nextRound}`,
      `Endless Arena · Round ${nextRound}`,
    );

    return {
      ...state,
      bossQueue: [...state.bossQueue, nextBoss],
      bossIndex: state.bossIndex + 1,
      round: nextRound,
      boss: nextBoss,
      current: nextBoss.value,
      hearts: state.maxHearts,
      mistakesOnBoss: 0,
      hintsUsedOnBoss: 0,
      activeHint: null,
      trail: [],
      status: 'fighting',
      lastEvent: {
        type: 'idle',
        message: `Round ${nextRound}: ${nextBoss.name} (${nextBoss.value.toLocaleString()}) enters the arena!`,
        seq: nextSeq,
      },
    };
  }

  const nextIndex = state.bossIndex + 1;
  const nextBoss = state.bossQueue[nextIndex];

  if (!nextBoss) {
    return {
      ...state,
      status: 'run_complete',
      lastEvent: {
        type: 'capture',
        message:
          state.mode === 'daily'
            ? `Daily Challenge (${state.dailyDateIso}) conquered! Copy your victory card below.`
            : state.mode === 'campaign'
              ? `All ${state.bossQueue.length} Campaign & Encore bosses captured! You mastered Prime Factorization.`
              : `Custom specimen ${state.boss.value.toLocaleString()} reduced to Golden Atomic ${state.current.toLocaleString()}!`,
        seq: nextSeq,
      },
    };
  }

  return {
    ...state,
    bossIndex: nextIndex,
    round: nextIndex + 1,
    boss: nextBoss,
    current: nextBoss.value,
    hearts: state.maxHearts,
    mistakesOnBoss: 0,
    hintsUsedOnBoss: 0,
    activeHint: null,
    trail: [],
    status: 'fighting',
    lastEvent: {
      type: 'idle',
      message: `Next encounter: ${nextBoss.name} (${nextBoss.value.toLocaleString()}) — ${nextBoss.title}`,
      seq: nextSeq,
    },
  };
}

export type CustomBossResult =
  | { ok: true; state: GameState }
  | { ok: false; error: string };

/**
 * Validates and launches a Custom Boss battle for any composite integer in [4, 1_000_000].
 */
export function startCustomBoss(n: number): CustomBossResult {
  if (!Number.isFinite(n) || !Number.isInteger(n)) {
    return { ok: false, error: 'Enter a whole integer between 4 and 1,000,000.' };
  }

  if (n < MIN_CUSTOM_BOSS || n > MAX_CUSTOM_BOSS) {
    return {
      ok: false,
      error: `Choose a composite number between ${MIN_CUSTOM_BOSS.toLocaleString()} and ${MAX_CUSTOM_BOSS.toLocaleString()}.`,
    };
  }

  if (isPrime(n)) {
    return {
      ok: false,
      error: `${n.toLocaleString()} is already a Golden Atomic prime! Enter a composite number (e.g. 420 or 1,729).`,
    };
  }

  return {
    ok: true,
    state: createInitialGameState('custom', { customNumber: n }),
  };
}

/**
 * Builds a compact emoji victory card for clipboard sharing (especially Daily Challenge).
 */
export function buildShareSummary(state: GameState): string {
  const headerLabel =
    state.mode === 'daily'
      ? `Daily ${state.dailyDateIso}`
      : state.mode === 'campaign'
        ? 'Campaign Mode'
        : state.mode === 'endless'
          ? `Endless Arena (Round ${state.round})`
          : `Custom Lab (#${state.boss.value.toLocaleString()})`;

  const lines: string[] = [
    `⚡ Factor-Monster Card Battler — ${headerLabel}`,
    `Score: ${state.score.toLocaleString()} | Best Streak: ${state.bestRunStreak}× | Captured: ${state.bossResults.length}/${state.mode === 'endless' ? state.bossResults.length : state.bossQueue.length}`,
  ];

  for (const result of state.bossResults) {
    const heartsBar = '❤️'.repeat(result.heartsLeft) + '🖤'.repeat(Math.max(0, MAX_HEARTS - result.heartsLeft));
    const badge = result.flawless ? ' ✨' : '';
    lines.push(
      `🛡️ ${result.bossValue.toLocaleString()} → 🟡${result.capturedPrime.toLocaleString()} ${heartsBar}${badge}`,
    );
  }

  lines.push('Play: https://github.com/blotto/factor-monster-battler');
  return lines.join('\n');
}

export function createEmptyPokedex(): PokedexState {
  return {
    entries: {},
    totalBossesDefeated: 0,
    bestStreak: 0,
    highScore: 0,
  };
}

export function recordCaptureInPokedex(
  pokedex: PokedexState,
  capturedPrime: number,
  bossValue: number,
  runStreak: number,
  runScore: number,
  nowIso: string = new Date().toISOString(),
): PokedexState {
  const existing = pokedex.entries[capturedPrime];
  const updatedEntry: PokedexEntry = existing
    ? {
        ...existing,
        captures: existing.captures + 1,
        bestFromBoss: Math.max(existing.bestFromBoss, bossValue),
      }
    : {
        prime: capturedPrime,
        captures: 1,
        firstCapturedAt: nowIso,
        bestFromBoss: bossValue,
      };

  return {
    entries: {
      ...pokedex.entries,
      [capturedPrime]: updatedEntry,
    },
    totalBossesDefeated: pokedex.totalBossesDefeated + 1,
    bestStreak: Math.max(pokedex.bestStreak, runStreak),
    highScore: Math.max(pokedex.highScore, runScore),
  };
}
