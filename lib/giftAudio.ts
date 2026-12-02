'use client';

import { GIFT_CONTENT } from './gift-content';

/**
 * Audio Engine for STEP 07: One Special Gift 🎁
 * Uses locally stored audio files with Web Audio API sparkle/chime synthesis fallback,
 * respects mute/unmute controls, and avoids overlapping sound playback.
 */
class GiftSoundManager {
  private static instance: GiftSoundManager;
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private activeAudio: HTMLAudioElement | null = null;

  private constructor() {
    // Singleton
  }

  public static getInstance(): GiftSoundManager {
    if (!GiftSoundManager.instance) {
      GiftSoundManager.instance = new GiftSoundManager();
    }
    return GiftSoundManager.instance;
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
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setMuted(muted: boolean): boolean {
    this.isMuted = muted;
    if (this.activeAudio) {
      this.activeAudio.muted = muted;
      if (muted) {
        this.activeAudio.pause();
      }
    }
    return this.isMuted;
  }

  public toggleMute(): boolean {
    return this.setMuted(!this.isMuted);
  }

  private stopActiveAudio(): void {
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {
        // Ignore reset failure
      }
      this.activeAudio = null;
    }
  }

  private tryPlayFile(path: string, volume = 0.55): Promise<boolean> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || this.isMuted) {
        resolve(false);
        return;
      }
      try {
        this.stopActiveAudio();
        const audio = new Audio(path);
        audio.volume = volume;
        audio.muted = this.isMuted;
        this.activeAudio = audio;
        audio
          .play()
          .then(() => resolve(true))
          .catch(() => {
            if (this.activeAudio === audio) {
              this.activeAudio = null;
            }
            resolve(false);
          });
      } catch {
        resolve(false);
      }
    });
  }

  /**
   * Play ribbon untying & gift box opening shimmer
   */
  public async playGiftOpen(): Promise<void> {
    if (this.isMuted) return;

    const played = await this.tryPlayFile(GIFT_CONTENT.audio.giftOpenUrl, 0.5);
    if (played) return;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77]; // C5 E5 G5 B5 soft shimmer
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.08;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  }

  /**
   * Play magical golden reveal chime when the lid swings open
   */
  public playMagicalReveal(): void {
    if (this.isMuted) return;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98]; // Warm D major sparkle
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }

  /**
   * Play celebration sound when surprise reveal completes
   */
  public async playCelebration(): Promise<void> {
    if (this.isMuted) return;

    const played = await this.tryPlayFile(GIFT_CONTENT.audio.giftCelebrationUrl, 0.55);
    if (played) return;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.35);
    });
  }
}

export const giftAudio = GiftSoundManager.getInstance();
