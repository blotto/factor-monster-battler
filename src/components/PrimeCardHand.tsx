import { Sparkles, Zap } from 'lucide-react';
import { BASE_PRIMES, getHandPrimesForBoss } from '../core/factorize.ts';

interface PrimeCardHandProps {
  current: number;
  disabled: boolean;
  hintPrime: number | null;
  onPlayPrime: (prime: number) => void;
}

const BASE_SET = new Set<number>(BASE_PRIMES);

function cardThemeClass(prime: number): string {
  switch (prime) {
    case 2:
      return 'prime-card--2';
    case 3:
      return 'prime-card--3';
    case 5:
      return 'prime-card--5';
    case 7:
      return 'prime-card--7';
    case 11:
      return 'prime-card--11';
    case 13:
      return 'prime-card--13';
    default:
      return 'prime-card--wild';
  }
}

export function PrimeCardHand({
  current,
  disabled,
  hintPrime,
  onPlayPrime,
}: PrimeCardHandProps) {
  const primes = getHandPrimesForBoss(current);

  return (
    <section className="card-hand-section" aria-label="Prime Attack Cards">
      <div className="card-hand-header">
        <span className="card-hand-label">
          <Zap size={14} aria-hidden="true" />
          Prime Attack Hand
        </span>
        <span className="card-hand-keys">Keys 1–{primes.length} · H for Hint</span>
      </div>

      <div className="card-hand-grid">
        {primes.map((prime, idx) => {
          const isWild = !BASE_SET.has(prime);
          const isHinted = hintPrime === prime;
          const hotkey = idx + 1;

          return (
            <button
              key={prime}
              type="button"
              disabled={disabled}
              onClick={() => onPlayPrime(prime)}
              className={[
                'prime-card',
                cardThemeClass(prime),
                isWild ? 'prime-card--is-wild' : '',
                isHinted ? 'prime-card--hinted' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-label={
                isWild
                  ? `Play Wild Prime divide by ${prime} (hotkey ${hotkey})`
                  : `Play divide by ${prime} (hotkey ${hotkey})`
              }
            >
              <span className="prime-card-hotkey" aria-hidden="true">
                {hotkey}
              </span>
              {isWild && (
                <span className="prime-card-wild-tag">
                  <Sparkles size={10} aria-hidden="true" />
                  WILD
                </span>
              )}
              <span className="prime-card-value">÷{prime}</span>
              <span className="prime-card-sub">{isWild ? 'Prime Lance' : 'Prime Bolt'}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
