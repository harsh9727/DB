'use client';

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

let sharedAudioContext: AudioContext | null = null;

/**
 * Returns a lazily initialized, resumed shared Web Audio context in the browser.
 */
export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioContext) {
    const win = window as WindowWithWebkitAudio;
    const AudioCtx = window.AudioContext ?? win.webkitAudioContext;
    if (AudioCtx) {
      sharedAudioContext = new AudioCtx();
    }
  }
  if (sharedAudioContext && sharedAudioContext.state === 'suspended') {
    sharedAudioContext.resume().catch(() => {});
  }
  return sharedAudioContext;
}

/**
 * Attempts to play a local audio file, returning true if playback started cleanly.
 */
export function tryPlayAudioFile(
  path: string,
  options?: {
    volume?: number;
    muted?: boolean;
    onAssignActive?: (audio: HTMLAudioElement) => void;
    onClearActive?: (audio: HTMLAudioElement) => void;
  }
): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || options?.muted) {
      resolve(false);
      return;
    }

    try {
      const audio = new Audio(path);
      audio.volume = options?.volume ?? 0.5;
      audio.muted = Boolean(options?.muted);
      options?.onAssignActive?.(audio);

      audio
        .play()
        .then(() => resolve(true))
        .catch(() => {
          options?.onClearActive?.(audio);
          resolve(false);
        });
    } catch {
      resolve(false);
    }
  });
}

/**
 * Plays a gentle sequence of synthesized Web Audio chime notes as a fallback.
 */
export function playSynthNoteSequence(
  frequencies: readonly number[],
  options?: {
    type?: OscillatorType;
    stepDelaySec?: number;
    peakGain?: number;
    durationSec?: number;
    attackSec?: number;
  }
): void {
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const type = options?.type ?? 'sine';
  const stepDelay = options?.stepDelaySec ?? 0.08;
  const peakGain = options?.peakGain ?? 0.13;
  const duration = options?.durationSec ?? 0.65;
  const attack = options?.attackSec ?? 0.03;

  frequencies.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = now + idx * stepDelay;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(peakGain, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.04);
  });
}
