import { useState } from 'react';
import { Award, Flame, RotateCcw, Sparkles, Trophy, X } from 'lucide-react';
import type { PokedexState } from '../core/gameEngine.ts';

interface PokedexDrawerProps {
  open: boolean;
  pokedex: PokedexState;
  onClose: () => void;
  onResetPokedex: () => void;
}

const FEATURED_PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37] as const;

export function PokedexDrawer({
  open,
  pokedex,
  onClose,
  onResetPokedex,
}: PokedexDrawerProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) {
    return null;
  }

  const capturedPrimes = Object.values(pokedex.entries).sort((a, b) => a.prime - b.prime);
  const discoveredSet = new Set<number>(capturedPrimes.map((e) => e.prime));

  const extraPrimes = capturedPrimes.filter(
    (entry) => !(FEATURED_PRIMES as readonly number[]).includes(entry.prime),
  );

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="factor-dex-drawer-title"
      onClick={onClose}
    >
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <p className="eyebrow">Golden Atomic Registry</p>
            <h2 id="factor-dex-drawer-title" className="drawer-title">
              <Sparkles size={20} className="icon-gold" aria-hidden="true" />
              Atomic Factor-Dex
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close Atomic Factor-Dex"
          >
            <X size={20} />
          </button>
        </div>

        <div className="pokedex-stats-grid">
          <div className="pokedex-stat">
            <Sparkles size={16} className="icon-gold" aria-hidden="true" />
            <span className="pokedex-stat-val">{capturedPrimes.length}</span>
            <span className="pokedex-stat-lbl">Primes Found</span>
          </div>
          <div className="pokedex-stat">
            <Trophy size={16} className="icon-cyan" aria-hidden="true" />
            <span className="pokedex-stat-val">{pokedex.totalBossesDefeated}</span>
            <span className="pokedex-stat-lbl">Bosses Cleared</span>
          </div>
          <div className="pokedex-stat">
            <Flame size={16} className="icon-orange" aria-hidden="true" />
            <span className="pokedex-stat-val">{pokedex.bestStreak}×</span>
            <span className="pokedex-stat-lbl">Best Streak</span>
          </div>
          <div className="pokedex-stat">
            <Award size={16} className="icon-violet" aria-hidden="true" />
            <span className="pokedex-stat-val">{pokedex.highScore.toLocaleString()}</span>
            <span className="pokedex-stat-lbl">High Score</span>
          </div>
        </div>

        <div className="drawer-body">
          <h3 className="drawer-section-title">Core Golden Atomics</h3>
          <div className="pokedex-grid">
            {FEATURED_PRIMES.map((prime) => {
              const entry = pokedex.entries[prime];
              const found = discoveredSet.has(prime) && entry !== undefined;
              return (
                <div
                  key={prime}
                  className={found ? 'atomic-tile atomic-tile--found' : 'atomic-tile atomic-tile--locked'}
                >
                  <span className="atomic-tile-num">{found ? prime : '?'}</span>
                  <span className="atomic-tile-meta">
                    {found ? `×${entry.captures} · max ${entry.bestFromBoss.toLocaleString()}` : `Prime #${prime}`}
                  </span>
                </div>
              );
            })}
          </div>

          {extraPrimes.length > 0 && (
            <>
              <h3 className="drawer-section-title">Exotic &amp; Wild Atomics</h3>
              <div className="pokedex-grid">
                {extraPrimes.map((entry) => (
                  <div key={entry.prime} className="atomic-tile atomic-tile--found atomic-tile--exotic">
                    <span className="atomic-tile-num">{entry.prime.toLocaleString()}</span>
                    <span className="atomic-tile-meta">
                      ×{entry.captures} · max {entry.bestFromBoss.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="drawer-footer">
          {!confirmReset ? (
            <button
              type="button"
              className="ghost-btn ghost-btn--danger"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={14} aria-hidden="true" />
              Reset Local Factor-Dex
            </button>
          ) : (
            <div className="confirm-reset-row">
              <span>Clear saved stats?</span>
              <button
                type="button"
                className="danger-btn"
                onClick={() => {
                  onResetPokedex();
                  setConfirmReset(false);
                }}
              >
                Confirm Reset
              </button>
              <button
                type="button"
                className="ghost-btn"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
