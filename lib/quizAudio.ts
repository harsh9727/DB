'use client';

import { QUIZ_CONTENT } from './quiz-content';

/**
 * Audio feedback manager for STEP 08: How Well Do You Know Us?
 * Plays optional local sound effects with Web Audio API synthesis fallback
 * and mute/unmute state management.
 */
class QuizSoundManager {
  private static instance: QuizSoundManager;
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private activeAudio: HTMLAudioElement | null = null;

  private constructor() {
    // Singleton
  }

  public static getInstance(): QuizSoundManager {
    if (!QuizSoundManager.instance) {
      QuizSoundManager.instance = new QuizSoundManager();
    }
    return QuizSoundManager.instance;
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

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.activeAudio) {
      this.activeAudio.muted = this.isMuted;
      if (this.isMuted) {
        this.activeAudio.pause();
      }
    }
    return this.isMuted;
  }

  private tryPlayFile(path: string, volume = 0.45): Promise<boolean> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || this.isMuted) {
        resolve(false);
        return;
      }
      try {
        if (this.activeAudio) {
          this.activeAudio.pause();
          this.activeAudio.currentTime = 0;
        }
        const audio = new Audio(path);
        audio.volume = volume;
        audio.muted = this.isMuted;
        this.activeAudio = audio;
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
   * Sweet chime for a correct answer
   */
  public async playSuccess(): Promise<void> {
    if (this.isMuted) return;

    const played = await this.tryPlayFile(QUIZ_CONTENT.audio.successUrl, 0.45);
    if (played) return;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [587.33, 880]; // D5 -> A5 sweet chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.08;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  /**
   * Playful soft nudge for an incorrect attempt
   */
  public playIncorrect(): void {
    if (this.isMuted) return;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.16);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  /**
   * Celebration chime on quiz completion
   */
  public async playCelebration(): Promise<void> {
    if (this.isMuted) return;

    const played = await this.tryPlayFile(QUIZ_CONTENT.audio.celebrationUrl, 0.5);
    if (played) return;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.075;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.15);
    });
  }
}

export const quizAudio = QuizSoundManager.getInstance();
