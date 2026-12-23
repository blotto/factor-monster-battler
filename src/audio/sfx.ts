/**
 * Zero-dependency Web Audio API retro arcade sound synthesizer.
 * Safely no-ops when muted or when Web Audio is unavailable.
 */

let audioCtx: AudioContext | null = null;
let muted = false;

function getAudioContext(): AudioContext | null {
  if (muted || typeof window === 'undefined') {
    return null;
  }

  const AudioContextCtor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextCtor) {
    return null;
  }

  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }

  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {
      // Ignore autoplay resume rejection before user gesture
    });
  }

  return audioCtx;
}

export function setSfxMuted(nextMuted: boolean): void {
  muted = nextMuted;
}

export function isSfxMuted(): boolean {
  return muted;
}

function primeToFrequency(prime: number): number {
  // Musical pentatonic-inspired harmonic mapping for base primes, scaling cleanly for wild primes
  const preset: Record<number, number> = {
    2: 329.63, // E4
    3: 392.0,  // G4
    5: 440.0,  // A4
    7: 523.25, // C5
    11: 587.33, // D5
    13: 659.25, // E5
  };
  const exact = preset[prime];
  if (exact !== undefined) {
    return exact;
  }
  return Math.min(1046.5, 680 + Math.log2(Math.max(17, prime)) * 52);
}

/**
 * Harmonic laser peel when a prime card cleanly divides the monster.
 */
export function playHitSound(prime: number): void {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  const now = ctx.currentTime;
  const baseFreq = primeToFrequency(prime);

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.12);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.17);
}

/**
 * Metallic shield-bounce buzz when a prime does not divide the monster.
 */
export function playBounceSound(): void {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = 'sawtooth';
  osc2.type = 'square';
  osc1.frequency.setValueAtTime(165, now);
  osc1.frequency.exponentialRampToValueAtTime(92, now + 0.18);
  osc2.frequency.setValueAtTime(218, now);
  osc2.frequency.exponentialRampToValueAtTime(118, now + 0.18);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.12, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.21);
  osc2.stop(now + 0.21);
}

/**
 * Soft crystalline chime when scanning a divisibility hint.
 */
export function playHintSound(): void {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  const now = ctx.currentTime;
  const notes = [587.33, 880.0];
  notes.forEach((freq, idx) => {
    const start = now + idx * 0.075;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.1, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.19);
  });
}

/**
 * Descending low arcade sweep on 0-heart defeat.
 */
export function playDefeatSound(): void {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(68, now + 0.45);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.5);
}

/**
 * Victorious radiant Golden Atomic capture arpeggio.
 */
export function playCaptureSound(): void {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  const now = ctx.currentTime;
  const arpeggio = [523.25, 659.25, 783.99, 987.77, 1046.5];
  arpeggio.forEach((freq, idx) => {
    const start = now + idx * 0.065;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = idx === arpeggio.length - 1 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.14, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.36);
  });
}
