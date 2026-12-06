'use client';

import { playSynthNoteSequence, tryPlayAudioFile } from '@/lib/audio/soundEngine';
import { GIFT_CONTENT } from '../constants/giftContent';

/**
 * Audio Engine for STEP 06: One Special Gift 🎁
 */
class GiftSoundManager {
  private static instance: GiftSoundManager;
  private isMuted = false;
  private activeAudio: HTMLAudioElement | null = null;

  private constructor() {}

  public static getInstance(): GiftSoundManager {
    if (!GiftSoundManager.instance) {
      GiftSoundManager.instance = new GiftSoundManager();
    }
    return GiftSoundManager.instance;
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

  private async playTrack(path: string, volume: number): Promise<boolean> {
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {
        // Ignore reset failure
      }
      this.activeAudio = null;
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

  public async playGiftOpen(): Promise<void> {
    if (this.isMuted) return;
    if (await this.playTrack(GIFT_CONTENT.audio.giftOpenUrl, 0.5)) return;

    playSynthNoteSequence([523.25, 659.25, 783.99, 987.77], {
      stepDelaySec: 0.08,
      peakGain: 0.12,
      durationSec: 0.65,
      attackSec: 0.04,
    });
  }

  public playMagicalReveal(): void {
    if (this.isMuted) return;
    playSynthNoteSequence([587.33, 739.99, 880, 1174.66, 1479.98], {
      type: 'triangle',
      stepDelaySec: 0.065,
      peakGain: 0.11,
      durationSec: 0.85,
      attackSec: 0.03,
    });
  }

  public async playCelebration(): Promise<void> {
    if (this.isMuted) return;
    if (await this.playTrack(GIFT_CONTENT.audio.giftCelebrationUrl, 0.55)) return;

    playSynthNoteSequence([523.25, 659.25, 783.99, 1046.5, 1318.51], {
      stepDelaySec: 0.07,
      peakGain: 0.14,
      durationSec: 1.3,
      attackSec: 0.05,
    });
  }
}

export const giftAudio = GiftSoundManager.getInstance();
