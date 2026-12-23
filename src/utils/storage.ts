import { createEmptyPokedex, type PokedexEntry, type PokedexState } from '../core/gameEngine.ts';

// Keep legacy storage key unchanged so players retain saved Factor-Dex progress.
const POKEDEX_KEY = 'fmb:pokedex:v1';
const MUTE_KEY = 'fmb:sfx-muted:v1';

export function loadPokedex(): PokedexState {
  if (typeof window === 'undefined') {
    return createEmptyPokedex();
  }

  try {
    const raw = window.localStorage.getItem(POKEDEX_KEY);
    if (!raw) {
      return createEmptyPokedex();
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return createEmptyPokedex();
    }

    const record = parsed as Record<string, unknown>;
    const rawEntries =
      record.entries && typeof record.entries === 'object'
        ? (record.entries as Record<string, unknown>)
        : {};
    const entries: Record<number, PokedexEntry> = {};

    for (const [key, val] of Object.entries(rawEntries)) {
      const prime = Number(key);
      if (
        Number.isInteger(prime) &&
        prime >= 2 &&
        val &&
        typeof val === 'object'
      ) {
        const item = val as Record<string, unknown>;
        const captures = typeof item.captures === 'number' ? item.captures : 1;
        const firstCapturedAt =
          typeof item.firstCapturedAt === 'string'
            ? item.firstCapturedAt
            : new Date().toISOString();
        const bestFromBoss = typeof item.bestFromBoss === 'number' ? item.bestFromBoss : prime;
        entries[prime] = { prime, captures, firstCapturedAt, bestFromBoss };
      }
    }

    return {
      entries,
      totalBossesDefeated:
        typeof record.totalBossesDefeated === 'number' ? record.totalBossesDefeated : 0,
      bestStreak: typeof record.bestStreak === 'number' ? record.bestStreak : 0,
      highScore: typeof record.highScore === 'number' ? record.highScore : 0,
    };
  } catch {
    return createEmptyPokedex();
  }
}

export function savePokedex(state: PokedexState): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(POKEDEX_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function loadMutedPreference(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    return window.localStorage.getItem(MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveMutedPreference(muted: boolean): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}
