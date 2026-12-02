'use client';

import { FIREWORKS_CONFIG } from './fireworks-content';

/**
 * Audio Engine for STEP 08: Midnight Fireworks Celebration 🎆
 * Plays optional local firework launch, explosion, and celebration sounds
 * strictly after user interaction, with Web Audio synthesis fallback and mute control.
 */
class FireworksSoundManager {
  private static instance: FireworksSoundManager;
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private hasUserInteracted: boolean = false;
  private lastLaunchAt: number = 0;
  private lastExplosionAt: number = 0;

  private constructor() {
    // Singleton
  }

  public static getInstance(): FireworksSoundManager {
    if (!FireworksSoundManager.instance) {
      FireworksSoundManager.instance = new FireworksSoundManager();
    }
    return FireworksSoundManager.instance;
  }

  public unlockFromGesture(): void {
    this.hasUserInteracted = true;
    const ctx = this.getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public toggleMute(): boolean {
    this.hasUserInteracted = true;
    this.isMuted = !this.isMuted;
    if (!this.isMuted) {
      this.unlockFromGesture();
    }
    return this.isMuted;
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended' && this.hasUserInteracted) {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tryPlayFile(path: string, volume: number): Promise<boolean> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || this.isMuted || !this.hasUserInteracted) {
        resolve(false);
        return;
      }
      try {
        const audio = new Audio(path);
        audio.volume = volume;
        audio
          .play()
          .then(() => resolve(true))
          .catch(() => resolve(false));
      } catch {
        resolve(false);
      }
    });
  }

  /**
   * Soft rising whistle on rocket launch (throttled to avoid overlapping clutter)
   */
  public async playLaunch(): Promise<void> {
    if (this.isMuted || !this.hasUserInteracted) return;
    const nowMs = Date.now();
    if (nowMs - this.lastLaunchAt < 380) return;
    this.lastLaunchAt = nowMs;

    const played = await this.tryPlayFile(FIREWORKS_CONFIG.audio.launchUrl, 0.22);
    if (played) return;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(1020, now + 0.45);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  /**
   * Warm distant firework pop + golden sparkle tail on burst
   */
  public async playExplosion(isGrandFinale = false): Promise<void> {
    if (this.isMuted || !this.hasUserInteracted) return;
    const nowMs = Date.now();
    if (!isGrandFinale && nowMs - this.lastExplosionAt < 280) return;
    this.lastExplosionAt = nowMs;

    const played = await this.tryPlayFile(
      FIREWORKS_CONFIG.audio.explosionUrl,
      isGrandFinale ? 0.52 : 0.3
    );
    if (played) return;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const dur = isGrandFinale ? 0.9 : 0.55;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const t = i / ctx.sampleRate;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 5.2);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isGrandFinale ? 900 : 620, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(isGrandFinale ? 0.24 : 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  /**
   * Warm celebration chord for the Grand Finale
   */
  public async playGrandFinale(): Promise<void> {
    if (this.isMuted || !this.hasUserInteracted) return;

    await this.playExplosion(true);
    const played = await this.tryPlayFile(FIREWORKS_CONFIG.audio.celebrationUrl, 0.36);
    if (played) return;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.08;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.45);
    });
  }
}

export const fireworksAudio = FireworksSoundManager.getInstance();
