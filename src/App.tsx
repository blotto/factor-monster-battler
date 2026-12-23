import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Copy,
  Flame,
  Heart,
  Infinity as InfinityIcon,
  Lightbulb,
  RotateCcw,
  Shield,
  Sliders,
  Sparkles,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  playBounceSound,
  playCaptureSound,
  playDefeatSound,
  playHintSound,
  playHitSound,
  setSfxMuted,
} from './audio/sfx.ts';
import { CustomBossBar } from './components/CustomBossBar.tsx';
import { MathPrimerModal } from './components/MathPrimerModal.tsx';
import { MonsterOrganism } from './components/MonsterOrganism.tsx';
import { PokedexDrawer } from './components/PokedexDrawer.tsx';
import { PrimeCardHand } from './components/PrimeCardHand.tsx';
import {
  divisorCount,
  formatFactorization,
  getHandPrimesForBoss,
  getMonsterTier,
  isPrime,
  primeOmega,
} from './core/factorize.ts';
import {
  advanceNextBoss,
  buildShareSummary,
  CAMPAIGN_BOSSES,
  createEmptyPokedex,
  createInitialGameState,
  playPrimeCard,
  recordCaptureInPokedex,
  retryCurrentBoss,
  startCustomBoss,
  useHint as applyHint,
  type GameMode,
  type GameState,
  type PokedexState,
} from './core/gameEngine.ts';
import {
  loadMutedPreference,
  loadPokedex,
  saveMutedPreference,
  savePokedex,
} from './utils/storage.ts';

interface ModeTab {
  id: GameMode;
  label: string;
}

const MODE_TABS: readonly ModeTab[] = [
  { id: 'campaign', label: `Campaign (${CAMPAIGN_BOSSES.length})` },
  { id: 'daily', label: 'Daily Challenge' },
  { id: 'endless', label: 'Endless' },
  { id: 'custom', label: 'Custom Boss' },
] as const;

export function App() {
  const [game, setGame] = useState<GameState>(() => createInitialGameState('campaign'));
  const [pokedex, setPokedex] = useState<PokedexState>(() => loadPokedex());
  const [muted, setMuted] = useState<boolean>(() => {
    const initial = loadMutedPreference();
    setSfxMuted(initial);
    return initial;
  });
  const [pokedexOpen, setPokedexOpen] = useState(false);
  const [primerOpen, setPrimerOpen] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const uniquePrimesCaptured = useMemo(
    () => Object.keys(pokedex.entries).length,
    [pokedex.entries],
  );

  const currentValue = game.current;
  const battleStatus = game.status;
  const currentTier = useMemo(() => getMonsterTier(currentValue), [currentValue]);
  const omegaRemaining = useMemo(() => primeOmega(currentValue), [currentValue]);
  const divisorsNow = useMemo(() => divisorCount(currentValue), [currentValue]);
  const cardsDisabled =
    battleStatus !== 'fighting' || isPrime(currentValue);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      setSfxMuted(next);
      saveMutedPreference(next);
      return next;
    });
  }, []);

  const handleSelectMode = useCallback((mode: GameMode) => {
    setCustomError(null);
    setCopiedShare(false);
    setGame(createInitialGameState(mode));
  }, []);

  const handlePlayPrime = useCallback((prime: number) => {
    setGame((prev) => {
      const next = playPrimeCard(prev, prime);
      if (next === prev) {
        return prev;
      }

      if (next.lastEvent.type === 'hit') {
        playHitSound(prime);
      } else if (next.lastEvent.type === 'capture') {
        playCaptureSound();
        setPokedex((prevDex) => {
          const updated = recordCaptureInPokedex(
            prevDex,
            next.current,
            next.boss.value,
            next.bestRunStreak,
            next.score,
          );
          savePokedex(updated);
          return updated;
        });
      } else if (next.lastEvent.type === 'bounce') {
        playBounceSound();
      } else if (next.lastEvent.type === 'defeat') {
        playDefeatSound();
      }

      return next;
    });
  }, []);

  const handleHint = useCallback(() => {
    setGame((prev) => {
      const next = applyHint(prev);
      if (next !== prev) {
        playHintSound();
      }
      return next;
    });
  }, []);

  const handleAdvance = useCallback(() => {
    setCopiedShare(false);
    setGame((prev) => advanceNextBoss(prev));
  }, []);

  const handleRetry = useCallback(() => {
    setGame((prev) => retryCurrentBoss(prev));
  }, []);

  const handleLaunchCustom = useCallback((value: number) => {
    const result = startCustomBoss(value);
    if (!result.ok) {
      setCustomError(result.error);
      return;
    }
    setCustomError(null);
    setCopiedShare(false);
    setGame(result.state);
  }, []);

  const handleCopyShare = useCallback(async () => {
    const text = buildShareSummary(game);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopiedShare(true);
        window.setTimeout(() => setCopiedShare(false), 2600);
      }
    } catch {
      // Fallback ignored gracefully if clipboard permissions are blocked
    }
  }, [game]);

  const handleResetPokedex = useCallback(() => {
    const fresh = createEmptyPokedex();
    savePokedex(fresh);
    setPokedex(fresh);
  }, []);

  // Keyboard shortcuts: 1-9 play card, H hint, M mute, Enter advance/retry, Escape close modals
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (pokedexOpen) setPokedexOpen(false);
        if (primerOpen) setPrimerOpen(false);
        return;
      }

      if (pokedexOpen || primerOpen) {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      if (event.key >= '1' && event.key <= '9') {
        const index = Number(event.key) - 1;
        const hand = getHandPrimesForBoss(currentValue);
        const selectedPrime = hand[index];
        if (selectedPrime !== undefined && !cardsDisabled) {
          event.preventDefault();
          handlePlayPrime(selectedPrime);
        }
        return;
      }

      const lower = event.key.toLowerCase();
      if (lower === 'h' && !cardsDisabled) {
        event.preventDefault();
        handleHint();
      } else if (lower === 'm') {
        event.preventDefault();
        toggleMute();
      } else if (event.key === 'Enter') {
        if (battleStatus === 'captured') {
          event.preventDefault();
          handleAdvance();
        } else if (battleStatus === 'defeated') {
          event.preventDefault();
          handleRetry();
        }
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    battleStatus,
    cardsDisabled,
    currentValue,
    handleAdvance,
    handleHint,
    handlePlayPrime,
    handleRetry,
    pokedexOpen,
    primerOpen,
    toggleMute,
  ]);

  const encounterCounter =
    game.mode === 'endless'
      ? `Endless Round ${game.round}`
      : game.mode === 'custom'
        ? 'Custom Lab Specimen'
        : game.mode === 'daily'
          ? `Daily ${game.dailyDateIso} · Boss ${game.bossIndex + 1} / ${game.bossQueue.length}`
          : game.boss.isEncore
            ? `Encore Boss ${game.bossIndex + 1} / ${game.bossQueue.length}`
            : `Boss ${game.bossIndex + 1} / ${game.bossQueue.length}`;

  const isFinalQueueBoss =
    game.mode !== 'endless' && game.bossIndex + 1 >= game.bossQueue.length;

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand-block">
          <div className="brand-mark" aria-hidden="true">
            <Sparkles size={20} />
          </div>
          <div>
            <h1 className="app-title">Factor-Monster Card Battler</h1>
            <p className="app-subtitle">
              Peel Prime Factorization Organisms down to radiant Golden Atomics
            </p>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="header-btn header-btn--gold"
            onClick={() => setPokedexOpen(true)}
          >
            <Sparkles size={16} aria-hidden="true" />
            <span>Factor-Dex</span>
            <span className="pill-count">{uniquePrimesCaptured}</span>
          </button>

          <button
            type="button"
            className="header-btn"
            onClick={() => setPrimerOpen(true)}
          >
            <BookOpen size={16} aria-hidden="true" />
            <span>How to Play</span>
          </button>

          <button
            type="button"
            className="header-btn icon-only-sm"
            onClick={toggleMute}
            aria-pressed={muted}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            title={muted ? 'Unmute SFX (M)' : 'Mute SFX (M)'}
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            <span className="hide-xs">{muted ? 'Muted' : 'SFX On'}</span>
          </button>
        </div>
      </header>

      <nav className="mode-tabs" aria-label="Game Modes">
        {MODE_TABS.map((tab) => {
          const active = game.mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={active ? 'mode-tab mode-tab--active' : 'mode-tab'}
              onClick={() => handleSelectMode(tab.id)}
            >
              {tab.id === 'campaign' && <Swords size={15} aria-hidden="true" />}
              {tab.id === 'daily' && <Calendar size={15} aria-hidden="true" />}
              {tab.id === 'endless' && <InfinityIcon size={15} aria-hidden="true" />}
              {tab.id === 'custom' && <Sliders size={15} aria-hidden="true" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {game.mode === 'custom' && (
        <CustomBossBar
          activeValue={game.boss.value}
          error={customError}
          onLaunchCustom={handleLaunchCustom}
        />
      )}

      {/* Live HUD Stats Bar */}
      <section className="hud-bar" aria-label="Battle Statistics">
        <div className="hud-stat">
          <span className="hud-label">Score</span>
          <span className="hud-value hud-value--cyan">
            <Trophy size={15} aria-hidden="true" />
            {game.score.toLocaleString()}
          </span>
        </div>

        <div className="hud-stat">
          <span className="hud-label">Streak</span>
          <span className="hud-value hud-value--orange">
            <Flame size={15} aria-hidden="true" />
            {game.streak}×
          </span>
        </div>

        <div className="hud-stat">
          <span className="hud-label">Hearts</span>
          <span className="hud-hearts" aria-label={`${game.hearts} of ${game.maxHearts} hearts`}>
            {Array.from({ length: game.maxHearts }).map((_, idx) => (
              <Heart
                key={idx}
                size={17}
                className={idx < game.hearts ? 'heart-full' : 'heart-empty'}
                fill={idx < game.hearts ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            ))}
          </span>
        </div>

        <div className="hud-stat">
          <span className="hud-label">Shields Ω(n)</span>
          <span className="hud-value">
            <Shield size={15} className="icon-cyan" aria-hidden="true" />
            {isPrime(game.current) ? '0 (Atomic)' : omegaRemaining}
          </span>
        </div>

        <div className="hud-stat">
          <span className="hud-label">Divisors d(n)</span>
          <span className="hud-value hud-value--violet">{divisorsNow}</span>
        </div>
      </section>

      {/* Main Arena */}
      <main className="arena-card">
        {game.status === 'run_complete' ? (
          <section className="victory-panel" aria-live="polite">
            <div className="victory-badge">
              <Sparkles size={28} />
            </div>
            <p className="eyebrow">
              {game.mode === 'daily'
                ? `Daily Challenge · ${game.dailyDateIso}`
                : game.mode === 'campaign'
                  ? 'Campaign & Semiprime Encore Complete'
                  : 'Custom Specimen Captured'}
            </p>
            <h2 className="victory-title">Golden Atomic Mastery!</h2>
            <p className="victory-sub">{game.lastEvent.message}</p>

            <div className="victory-metrics">
              <div className="victory-metric">
                <span>Final Score</span>
                <strong>{game.score.toLocaleString()}</strong>
              </div>
              <div className="victory-metric">
                <span>Best Streak</span>
                <strong>{game.bestRunStreak}×</strong>
              </div>
              <div className="victory-metric">
                <span>Captured</span>
                <strong>{game.bossResults.length}</strong>
              </div>
            </div>

            <div className="victory-ledger">
              {game.bossResults.map((res, idx) => (
                <div key={`${res.bossValue}-${idx}`} className="ledger-row">
                  <span className="ledger-boss">
                    {res.bossValue.toLocaleString()} = {formatFactorization(res.bossValue)}
                  </span>
                  <span className="ledger-atomic">
                    🟡 {res.capturedPrime.toLocaleString()}
                    {res.flawless ? ' ✨' : ''}
                  </span>
                </div>
              ))}
            </div>

            <div className="victory-actions">
              <button type="button" className="primary-btn" onClick={handleCopyShare}>
                {copiedShare ? <Check size={16} /> : <Copy size={16} />}
                {copiedShare ? 'Copied Victory Card!' : 'Copy Emoji Victory Card'}
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => handleSelectMode(game.mode)}
              >
                <RotateCcw size={16} />
                Play Again
              </button>
            </div>
          </section>
        ) : (
          <>
            <div className="boss-header">
              <div className="boss-title-wrap">
                <div className="boss-meta-row">
                  <span className="encounter-pill">{encounterCounter}</span>
                  <span className={`tier-badge tier-badge--${currentTier.id}`}>
                    {currentTier.label}
                  </span>
                </div>
                <h2 className="boss-name">{game.boss.name}</h2>
                <p className="boss-subtitle">{game.boss.title}</p>
              </div>

              <div className="boss-header-tools">
                <button
                  type="button"
                  className="hint-btn"
                  disabled={cardsDisabled}
                  onClick={handleHint}
                >
                  <Lightbulb size={15} aria-hidden="true" />
                  <span>Hint (H)</span>
                </button>
              </div>
            </div>

            <div className="arena-center">
              <MonsterOrganism
                current={game.current}
                bossName={game.boss.name}
                status={game.status}
                eventType={game.lastEvent.type}
                eventSeq={game.lastEvent.seq}
              />

              <div className="arena-telemetry">
                <div
                  className={`event-banner event-banner--${game.lastEvent.type}`}
                  role="status"
                  aria-live="polite"
                >
                  {game.lastEvent.message}
                </div>

                {/* Live Factorization Chain */}
                <div className="chain-panel" aria-label="Factorization Chain">
                  <div className="chain-header">
                    <span className="chain-title">Live Factorization Chain</span>
                    {(game.status === 'captured' || isPrime(game.current)) && (
                      <span className="canonical-chip">
                        {game.boss.value.toLocaleString()} = {formatFactorization(game.boss.value)}
                      </span>
                    )}
                  </div>

                  <div className="chain-tokens">
                    <span className="chain-num">{game.boss.value.toLocaleString()}</span>
                    {game.trail.map((step, idx) => (
                      <span key={`${step.from}-${step.prime}-${idx}`} className="chain-step">
                        <span className="chain-arrow" aria-hidden="true">
                          →
                        </span>
                        <span className="chain-op">÷{step.prime}</span>
                        <span className="chain-arrow" aria-hidden="true">
                          →
                        </span>
                        <span
                          className={
                            idx === game.trail.length - 1 && isPrime(step.to)
                              ? 'chain-num chain-num--atomic'
                              : 'chain-num'
                          }
                        >
                          {step.to.toLocaleString()}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action CTAs for Captured / Defeated states */}
                {game.status === 'captured' && (
                  <div className="stage-cta-row">
                    <button type="button" className="gold-btn" onClick={handleAdvance}>
                      <Sparkles size={16} aria-hidden="true" />
                      <span>
                        {isFinalQueueBoss
                          ? game.mode === 'daily'
                            ? 'View Daily Victory Card'
                            : 'Complete Run'
                          : 'Next Boss (Enter)'}
                      </span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                    {game.mode === 'endless' && (
                      <button type="button" className="secondary-btn" onClick={handleCopyShare}>
                        {copiedShare ? <Check size={15} /> : <Copy size={15} />}
                        {copiedShare ? 'Copied!' : 'Copy Run Card'}
                      </button>
                    )}
                  </div>
                )}

                {game.status === 'defeated' && (
                  <div className="stage-cta-row">
                    <button type="button" className="danger-cta-btn" onClick={handleRetry}>
                      <RotateCcw size={16} aria-hidden="true" />
                      <span>Retry {game.boss.name} (Enter)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <PrimeCardHand
              current={game.current}
              disabled={cardsDisabled}
              hintPrime={game.activeHint?.prime ?? null}
              onPlayPrime={handlePlayPrime}
            />
          </>
        )}
      </main>

      <footer className="app-footer">
        <span>
          Open-source tactical math card-battler · Zero external media ·{' '}
          <a
            href="https://prime-studio-523750734001.us-east1.run.app/build/factor-monster-card-battler"
            target="_blank"
            rel="noopener noreferrer"
          >
            Inspired by Prime Studio
          </a>
        </span>
      </footer>

      <PokedexDrawer
        open={pokedexOpen}
        pokedex={pokedex}
        onClose={() => setPokedexOpen(false)}
        onResetPokedex={handleResetPokedex}
      />

      <MathPrimerModal open={primerOpen} onClose={() => setPrimerOpen(false)} />
    </div>
  );
}

export default App;
