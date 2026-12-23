import { BookOpen, ExternalLink, Keyboard, Shield, Sparkles, X } from 'lucide-react';

interface MathPrimerModalProps {
  open: boolean;
  onClose: () => void;
}

export function MathPrimerModal({ open, onClose }: MathPrimerModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="math-primer-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <p className="eyebrow">Tactical Field Manual</p>
            <h2 id="math-primer-title" className="drawer-title">
              <BookOpen size={20} className="icon-cyan" aria-hidden="true" />
              How to Play &amp; Math Primer
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close How to Play modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="primer-content">
          <section className="primer-section">
            <h3>
              <Shield size={16} className="icon-cyan" aria-hidden="true" />
              Battle Rules
            </h3>
            <ul>
              <li>
                Every composite boss is rendered live as a <strong>Prime Factorization Organism</strong>.
                Its concentric shield rings equal <strong>Ω(n)</strong> — the total number of prime factors
                counted with multiplicity.
              </li>
              <li>
                Play a <strong>Prime Attack Card</strong> (<code>÷2</code>, <code>÷3</code>, <code>÷5</code>,{' '}
                <code>÷7</code>, <code>÷11</code>, <code>÷13</code>, or glowing purple{' '}
                <strong>WILD ÷p</strong> cards) that divides the boss cleanly to peel off one ring and grow your
                streak multiplier.
              </li>
              <li>
                Wrong divisions bounce off the shield, reset your streak, and cost 1 of your 3 hearts.
              </li>
              <li>
                When only a single prime remains, the boss transforms into a radiant{' '}
                <strong>Golden Atomic</strong> and is automatically captured into your Factor-Dex! Cards lock so you
                never divide down to <code>1</code>.
              </li>
            </ul>
          </section>

          <section className="primer-section">
            <h3>
              <Sparkles size={16} className="icon-gold" aria-hidden="true" />
              The Number Theory Inside
            </h3>
            <ul>
              <li>
                <strong>Fundamental Theorem of Arithmetic:</strong> Every integer greater than 1 has a unique prime
                factorization, regardless of the order you peel its rings.
              </li>
              <li>
                <strong>Prime Omega Ω(n):</strong> For Mega-Boss <code>2,520 = 2³ × 3² × 5 × 7</code>, there are{' '}
                <code>3 + 2 + 1 + 1 = 7</code> prime factors — so 7 shimmering shield rings!
              </li>
              <li>
                <strong>Divisor Count d(n):</strong> Multiply each exponent plus one. For <code>2,520</code>:{' '}
                <code>(3+1)(2+1)(1+1)(1+1) = 48</code> positive divisors!
              </li>
              <li>
                <strong>Semiprime Enigmas:</strong> Bosses like <code>143 = 11 × 13</code> and{' '}
                <code>667 = 23 × 29</code> have only 2 rings, yet shrug off small primes — the exact asymmetry
                behind modern public-key cryptography.
              </li>
            </ul>
          </section>

          <section className="primer-section">
            <h3>
              <Keyboard size={16} className="icon-violet" aria-hidden="true" />
              Keyboard Controls
            </h3>
            <p className="primer-keys">
              <kbd>1</kbd>–<kbd>9</kbd> Play card · <kbd>H</kbd> Divisibility hint · <kbd>Enter</kbd> Next boss /
              Retry · <kbd>M</kbd> Mute audio
            </p>
          </section>

          <div className="primer-callout">
            <p>
              Inspired by <strong>Prime Studio&apos;s Prime Factorization Organisms</strong> exhibit.
            </p>
            <a
              href="https://prime-studio-523750734001.us-east1.run.app/build/factor-monster-card-battler"
              target="_blank"
              rel="noopener noreferrer"
              className="primer-link"
            >
              Visit Prime Studio Exhibit
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
