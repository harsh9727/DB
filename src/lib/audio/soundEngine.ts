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
 * Automatically clears active references when playback finishes or errors.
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
    if (typeof window === 'undefined' || options?.muted || !path.trim()) {
      resolve(false);
      return;
    }

    try {
      const audio = new Audio(path);
      audio.volume = options?.volume ?? 0.5;
      audio.muted = Boolean(options?.muted);

      const handleDone = () => {
        options?.onClearActive?.(audio);
      };
      audio.addEventListener('ended', handleDone, { once: true });
      audio.addEventListener('error', handleDone, { once: true });
      options?.onAssignActive?.(audio);

      audio
        .play()
        .then(() => resolve(true))
        .catch(() => {
          handleDone();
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

/**
 * Plays a single synthesized frequency sweep fallback (used for gentle whooshes, pops, or errors).
 */
export function playSynthSweep(options: {
  type?: OscillatorType;
  startFreq: number;
  endFreq: number;
  sweepDurationSec: number;
  releaseDurationSec?: number;
  peakGain?: number;
  attackSec?: number;
}): void {
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const release = options.releaseDurationSec ?? options.sweepDurationSec + 0.05;
  const peakGain = options.peakGain ?? 0.12;
  const attackSec = options.attackSec ?? 0.02;

  osc.type = options.type ?? 'triangle';
  osc.frequency.setValueAtTime(options.startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(20, options.endFreq),
    now + options.sweepDurationSec
  );

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + attackSec);
  gain.gain.exponentialRampToValueAtTime(0.0005, now + release);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + release + 0.03);
}

/**
 * Plays a filtered white-noise burst fallback (used for candle blowouts and distant firework pops).
 */
export function playSynthNoiseBurst(options: {
  durationSec: number;
  startCutoffHz: number;
  endCutoffHz: number;
  peakGain: number;
  envelope?: 'sine' | 'exp';
}): void {
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * options.durationSec));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i += 1) {
    const t = i / ctx.sampleRate;
    const shape =
      options.envelope === 'sine'
        ? Math.sin((Math.PI * i) / bufferSize)
        : Math.exp(-t * 5.2);
    data[i] = (Math.random() * 2 - 1) * shape;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(options.startCutoffHz, now);
  filter.frequency.exponentialRampToValueAtTime(
    Math.max(40, options.endCutoffHz),
    now + options.durationSec
  );

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(options.peakGain, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + options.durationSec);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

/**
 * Shared stateful audio controller managing per-step mute state and single-track playback.
 */
export class StepAudioController {
  private muted = false;
  private activeAudio: HTMLAudioElement | null = null;

  public getMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): boolean {
    this.muted = muted;
    if (this.activeAudio) {
      this.activeAudio.muted = muted;
      if (muted) {
        this.activeAudio.pause();
      }
    }
    return this.muted;
  }

  public toggleMute(): boolean {
    return this.setMuted(!this.muted);
  }

  public stopActiveTrack(): void {
    if (!this.activeAudio) return;
    try {
      this.activeAudio.pause();
      this.activeAudio.currentTime = 0;
    } catch {
      // Ignore audio reset errors
    }
    this.activeAudio = null;
  }

  public playTrack(path: string, volume = 0.5): Promise<boolean> {
    if (this.muted) return Promise.resolve(false);
    this.stopActiveTrack();

    return tryPlayAudioFile(path, {
      volume,
      muted: this.muted,
      onAssignActive: (audio) => {
        this.activeAudio = audio;
      },
      onClearActive: (audio) => {
        if (this.activeAudio === audio) {
          this.activeAudio = null;
        }
      },
    });
  }
}
