'use client';

import {
  getSharedAudioContext,
  playSynthNoteSequence,
  tryPlayAudioFile,
} from '@/lib/audio/soundEngine';
import { QUIZ_CONTENT } from '../constants/quizContent';

/**
 * Audio feedback manager for STEP 05: How Well Do You Know Us?
 */
class QuizSoundManager {
  private static instance: QuizSoundManager;
  private isMuted = false;
  private activeAudio: HTMLAudioElement | null = null;

  private constructor() {}

  public static getInstance(): QuizSoundManager {
    if (!QuizSoundManager.instance) {
      QuizSoundManager.instance = new QuizSoundManager();
    }
    return QuizSoundManager.instance;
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

  private async playTrack(path: string, volume: number): Promise<boolean> {
    if (this.activeAudio) {
      this.activeAudio.pause();
      this.activeAudio.currentTime = 0;
    }
    return tryPlayAudioFile(path, {
      volume,
      muted: this.isMuted,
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

  public async playSuccess(): Promise<void> {
    if (this.isMuted) return;
    if (await this.playTrack(QUIZ_CONTENT.audio.successUrl, 0.45)) return;

    playSynthNoteSequence([587.33, 880], {
      stepDelaySec: 0.08,
      peakGain: 0.14,
      durationSec: 0.45,
    });
  }

  public playIncorrect(): void {
    if (this.isMuted) return;
    const ctx = getSharedAudioContext();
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

  public async playCelebration(): Promise<void> {
    if (this.isMuted) return;
    if (await this.playTrack(QUIZ_CONTENT.audio.celebrationUrl, 0.5)) return;

    playSynthNoteSequence([523.25, 659.25, 783.99, 1046.5], {
      stepDelaySec: 0.075,
      peakGain: 0.13,
      durationSec: 1.1,
      attackSec: 0.04,
    });
  }
}

export const quizAudio = QuizSoundManager.getInstance();
