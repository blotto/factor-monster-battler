import { factorsOf, isPrime } from '../core/factorize.ts';
import type { BattleEventType, BattleStatus } from '../core/gameEngine.ts';

interface MonsterOrganismProps {
  current: number;
  bossName: string;
  status: BattleStatus;
  eventType: BattleEventType;
  eventSeq: number;
}

interface RingVisual {
  radius: number;
  prime: number;
  color: string;
  nodeCount: number;
  durationSec: number;
  reverse: boolean;
  strokeDash: string;
}

function colorForPrime(prime: number): string {
  switch (prime) {
    case 2:
      return '#38bdf8'; // electric sky
    case 3:
      return '#34d399'; // emerald mint
    case 5:
      return '#fb923c'; // solar orange
    case 7:
      return '#f43f5e'; // plasma rose
    case 11:
      return '#e879f9'; // neon fuchsia
    case 13:
      return '#818cf8'; // royal indigo
    default:
      return '#c084fc'; // wild ultraviolet
  }
}

function buildRingVisuals(factors: number[]): RingVisual[] {
  // Show one concentric shield ring per prime factor in factorsOf(current),
  // cleanly spaced between inner core (r=48) and outer rim (r=134).
  const count = factors.length;
  if (count === 0) {
    return [];
  }

  const minRadius = 56;
  const maxRadius = 134;
  const step = count === 1 ? 0 : (maxRadius - minRadius) / (count - 1);

  return factors.map((prime, idx) => {
    const radius = count === 1 ? 94 : minRadius + idx * step;
    // Cap rendered orbital dots at 13 so high wild primes remain crisp & symmetrical
    const nodeCount = Math.min(prime, 13);
    const durationSec = 14 + idx * 4.5;
    const reverse = idx % 2 === 1;
    const strokeDash = idx % 3 === 0 ? 'none' : idx % 3 === 1 ? '6 4' : '12 4 3 4';

    return {
      radius,
      prime,
      color: colorForPrime(prime),
      nodeCount,
      durationSec,
      reverse,
      strokeDash,
    };
  });
}

export function MonsterOrganism({
  current,
  bossName,
  status,
  eventType,
  eventSeq,
}: MonsterOrganismProps) {
  const goldenAtomic = isPrime(current);
  const factors = factorsOf(current);
  const rings = goldenAtomic ? [] : buildRingVisuals(factors);

  const animClass =
    status === 'captured' || goldenAtomic
      ? 'organism-stage organism-stage--captured'
      : status === 'defeated'
        ? 'organism-stage organism-stage--defeated'
        : eventType === 'hit'
          ? 'organism-stage organism-stage--hit'
          : eventType === 'bounce'
            ? 'organism-stage organism-stage--bounce'
            : 'organism-stage';

  const formattedNumber = current.toLocaleString();
  const coreFontSize =
    formattedNumber.length <= 3
      ? 34
      : formattedNumber.length <= 5
        ? 28
        : formattedNumber.length <= 7
          ? 22
          : 18;

  const ariaLabel = goldenAtomic
    ? `${bossName} reduced to radiant Golden Atomic prime ${formattedNumber}, ready to capture.`
    : `${bossName} at value ${formattedNumber} with ${factors.length} active prime shield rings.`;

  return (
    <div className={animClass} key={`${eventType}-${eventSeq}`}>
      <svg
        viewBox="0 0 300 300"
        className="organism-svg"
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <radialGradient id="fmb-bg-glow" cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor={goldenAtomic ? '#fbbf24' : status === 'defeated' ? '#ef4444' : '#38bdf8'}
              stopOpacity={goldenAtomic ? '0.38' : '0.2'}
            />
            <stop
              offset="65%"
              stopColor={goldenAtomic ? '#f59e0b' : '#6366f1'}
              stopOpacity={goldenAtomic ? '0.12' : '0.07'}
            />
            <stop offset="100%" stopColor="#090d1a" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="fmb-core-composite" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0b1120" />
          </radialGradient>

          <radialGradient id="fmb-core-golden" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="48%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </radialGradient>

          <filter id="fmb-soft-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ambient cosmic aura */}
        <circle cx="150" cy="150" r="144" fill="url(#fmb-bg-glow)" />

        {/* Subtle geometric radar hairlines */}
        <g opacity="0.16" stroke="#94a3b8" strokeWidth="0.75">
          <line x1="150" y1="12" x2="150" y2="288" strokeDasharray="3 6" />
          <line x1="12" y1="150" x2="288" y2="150" strokeDasharray="3 6" />
          <circle cx="150" cy="150" r="138" fill="none" strokeDasharray="2 8" />
        </g>

        {goldenAtomic ? (
          /* Radiant Golden Atomic transformation */
          <g className="golden-atomic-burst">
            <g className="orbit-cw" style={{ animationDuration: '18s' }}>
              {Array.from({ length: 12 }).map((_, idx) => {
                const angleDeg = idx * 30;
                return (
                  <line
                    key={angleDeg}
                    x1="150"
                    y1="38"
                    x2="150"
                    y2="78"
                    stroke="#fde047"
                    strokeWidth={idx % 2 === 0 ? '2.5' : '1.4'}
                    strokeLinecap="round"
                    opacity={idx % 2 === 0 ? '0.9' : '0.55'}
                    transform={`rotate(${angleDeg} 150 150)`}
                  />
                );
              })}
              <circle
                cx="150"
                cy="150"
                r="102"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2"
                strokeDasharray="10 6"
                opacity="0.78"
              />
            </g>

            <g className="orbit-ccw" style={{ animationDuration: '11s' }}>
              <circle
                cx="150"
                cy="150"
                r="78"
                fill="none"
                stroke="#fef08a"
                strokeWidth="2.4"
                opacity="0.9"
                filter="url(#fmb-soft-glow)"
              />
              {Array.from({ length: 6 }).map((_, idx) => {
                const angle = (idx / 6) * Math.PI * 2;
                const cx = 150 + Math.cos(angle) * 78;
                const cy = 150 + Math.sin(angle) * 78;
                return (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r="5"
                    fill="#fef9c3"
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                  />
                );
              })}
            </g>
          </g>
        ) : (
          /* Concentric Prime Shield Rings (Ω(n) count) */
          <g className="shield-rings-group">
            {rings.map((ring, ringIdx) => {
              const spinClass = ring.reverse ? 'orbit-ccw' : 'orbit-cw';
              const nodeRadius = rings.length > 6 ? 3.2 : 4.2;
              return (
                <g
                  key={`${ringIdx}-${ring.radius.toFixed(1)}`}
                  className={spinClass}
                  style={{ animationDuration: `${ring.durationSec}s` }}
                >
                  <circle
                    cx="150"
                    cy="150"
                    r={ring.radius}
                    fill="none"
                    stroke={ring.color}
                    strokeWidth={rings.length > 6 ? '1.8' : '2.3'}
                    strokeDasharray={ring.strokeDash === 'none' ? undefined : ring.strokeDash}
                    opacity="0.78"
                    filter="url(#fmb-soft-glow)"
                  />
                  {Array.from({ length: ring.nodeCount }).map((_, nodeIdx) => {
                    const angle = (nodeIdx / ring.nodeCount) * Math.PI * 2 - Math.PI / 2;
                    const cx = 150 + Math.cos(angle) * ring.radius;
                    const cy = 150 + Math.sin(angle) * ring.radius;
                    return (
                      <circle
                        key={nodeIdx}
                        cx={cx}
                        cy={cy}
                        r={nodeRadius}
                        fill="#f8fafc"
                        stroke={ring.color}
                        strokeWidth="1.8"
                      />
                    );
                  })}
                </g>
              );
            })}
          </g>
        )}

        {/* Impact ring flash overlay on hit or bounce */}
        {(eventType === 'hit' || eventType === 'bounce') && !goldenAtomic && (
          <circle
            cx="150"
            cy="150"
            r="116"
            fill="none"
            stroke={eventType === 'hit' ? '#38bdf8' : '#fb7185'}
            strokeWidth="4"
            className="impact-pulse-ring"
          />
        )}

        {/* Central Organism Nucleus */}
        <circle
          cx="150"
          cy="150"
          r={goldenAtomic ? 50 : 44}
          fill={goldenAtomic ? 'url(#fmb-core-golden)' : 'url(#fmb-core-composite)'}
          stroke={
            goldenAtomic
              ? '#fef08a'
              : status === 'defeated'
                ? '#ef4444'
                : eventType === 'bounce'
                  ? '#fb7185'
                  : '#60a5fa'
          }
          strokeWidth={goldenAtomic ? '3.5' : '2.5'}
          filter="url(#fmb-soft-glow)"
        />

        {/* Core integer readout */}
        <text
          x="150"
          y={goldenAtomic ? '148' : '151'}
          textAnchor="middle"
          dominantBaseline="central"
          fill={goldenAtomic ? '#1c1917' : '#f8fafc'}
          fontSize={coreFontSize}
          fontWeight="800"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
        >
          {formattedNumber}
        </text>

        {goldenAtomic ? (
          <text
            x="150"
            y="175"
            textAnchor="middle"
            fill="#451a03"
            fontSize="8.5"
            fontWeight="800"
            letterSpacing="1.2"
          >
            ATOMIC
          </text>
        ) : (
          <text
            x="150"
            y="177"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.5"
            fontWeight="700"
            letterSpacing="0.8"
          >
            Ω = {factors.length}
          </text>
        )}
      </svg>
    </div>
  );
}
