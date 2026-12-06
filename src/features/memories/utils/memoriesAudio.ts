'use client';

import {
  getSharedAudioContext,
  playSynthNoteSequence,
  tryPlayAudioFile,
} from '@/lib/audio/soundEngine';

/**
 * Memories Audio Engine
 * Handles page-turn chimes for the Polaroid memory wall & lightbox.
 */
class MemoriesAudioManager {
  private static instance: MemoriesAudioManager;
  private isMuted = false;

  private constructor() {}

  public static getInstance(): MemoriesAudioManager {
    if (!MemoriesAudioManager.instance) {
      MemoriesAudioManager.instance = new MemoriesAudioManager();
    }
    return MemoriesAudioManager.instance;
  }

  public notifyInteraction(): void {
    getSharedAudioContext();
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public playPageTurn(): void {
    if (this.isMuted) return;
    tryPlayAudioFile('/audio/memory-transition.mp3', { volume: 0.4 })
      .then((played) => {
        if (!played) {
          playSynthNoteSequence([523.25, 659.25, 783.99], {
            stepDelaySec: 0.06,
            peakGain: 0.08,
            durationSec: 0.35,
            attackSec: 0.02,
          });
        }
      })
      .catch(() => {});
  }
}

export const memoriesAudio = MemoriesAudioManager.getInstance();
