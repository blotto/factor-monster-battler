/**
 * Zero-dependency Web Audio API retro arcade sound synthesizer.
 * Hardened for Mobile Chrome (Android & iOS WebKit):
 * - Sets `navigator.audioSession.type = 'playback'` (iOS 17+) and plays an unmuted
 *   looping silent PCM `<audio playsinline>` element inside tap gestures so audio plays
 *   even when the iPhone hardware Silent/Ringer switch is ON.
 * - Handles `suspended` and iOS `interrupted` states and awaits `ctx.resume()` before
 *   scheduling oscillators so the very first tap never drops its sound.
 */

interface NavigatorWithAudioSession extends Navigator {
  audioSession?: { type: string };
}

let audioCtx: AudioContext | null = null;
let unlockAudioEl: HTMLAudioElement | null = null;
let cachedSilentWav: string | null = null;
let muted = false;

function getSilentWavDataUri(): string {
  if (cachedSilentWav) return cachedSilentWav;
  const sampleRate = 8000;
  const numSamples = 800;
  const bytes = new Uint8Array(44 + numSamples);
  const view = new DataView(bytes.buffer);
  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i += 1) bytes[off + i] = s.charCodeAt(i);
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples, true);
  bytes.fill(0x80, 44);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]!);
  cachedSilentWav = `data:audio/wav;base64,${btoa(bin)}`;
  return cachedSilentWav;
}

function primeMobilePlaybackSession(): void {
  if (typeof navigator !== 'undefined') {
    const nav = navigator as NavigatorWithAudioSession;
    if (nav.audioSession && nav.audioSession.type !== 'playback') {
      try {
        nav.audioSession.type = 'playback';
      } catch {
        // Ignore on unsupported browsers
      }
    }
  }
  if (typeof document === 'undefined' || muted) return;
  try {
    if (!unlockAudioEl) {
      const el = document.createElement('audio');
      el.setAttribute('playsinline', '');
      el.setAttribute('webkit-playsinline', '');
      el.setAttribute('x-webkit-airplay', 'deny');
      el.loop = true;
      el.muted = false;
      el.volume = 1;
      el.preload = 'auto';
      el.src = getSilentWavDataUri();
      unlockAudioEl = el;
    }
    if (unlockAudioEl.paused) {
      void unlockAudioEl.play()?.catch(() => undefined);
    }
  } catch {
    // Ignore in restricted environments
  }
}

function withRunningAudioContext(run: (ctx: AudioContext) => void): void {
  if (muted || typeof window === 'undefined') {
    return;
  }

  primeMobilePlaybackSession();

  const AudioContextCtor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextCtor) {
    return;
  }

  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }

  const ctx = audioCtx;
  if (ctx.state === 'running') {
    run(ctx);
    return;
  }

  void ctx
    .resume()
    .then(() => {
      if (!muted && ctx.state === 'running') {
        run(ctx);
      }
    })
    .catch(() => undefined);
}

export function setSfxMuted(nextMuted: boolean): void {
  muted = nextMuted;
  if (nextMuted && unlockAudioEl && !unlockAudioEl.paused) {
    try {
      unlockAudioEl.pause();
    } catch {
      // Ignore
    }
  }
}

export function isSfxMuted(): boolean {
  return muted;
}

function primeToFrequency(prime: number): number {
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
  withRunningAudioContext((ctx) => {
    const now = ctx.currentTime + 0.005;
    const baseFreq = primeToFrequency(prime);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.12);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  });
}

/**
 * Metallic shield-bounce buzz when a prime does not divide the monster.
 */
export function playBounceSound(): void {
  withRunningAudioContext((ctx) => {
    const now = ctx.currentTime + 0.005;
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
    gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.21);
    osc2.stop(now + 0.21);
  });
}

/**
 * Soft crystalline chime when scanning a divisibility hint.
 */
export function playHintSound(): void {
  withRunningAudioContext((ctx) => {
    const now = ctx.currentTime + 0.005;
    const notes = [587.33, 880.0];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.19);
    });
  });
}

/**
 * Descending low arcade sweep on 0-heart defeat.
 */
export function playDefeatSound(): void {
  withRunningAudioContext((ctx) => {
    const now = ctx.currentTime + 0.005;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.45);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  });
}

/**
 * Victorious radiant Golden Atomic capture arpeggio.
 */
export function playCaptureSound(): void {
  withRunningAudioContext((ctx) => {
    const now = ctx.currentTime + 0.005;
    const arpeggio = [523.25, 659.25, 783.99, 987.77, 1046.5];
    arpeggio.forEach((freq, idx) => {
      const start = now + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === arpeggio.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  });
}
