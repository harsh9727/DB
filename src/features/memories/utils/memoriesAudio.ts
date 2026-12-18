'use client';

import {
  StepAudioController,
  getSharedAudioContext,
  playSynthNoteSequence,
} from '@/lib/audio/soundEngine';

/**
 * Memories Audio Engine
 * Handles page-turn chimes for the Polaroid memory wall & lightbox.
 */
class MemoriesAudioManager extends StepAudioController {
  private static instance: MemoriesAudioManager;

  private constructor() {
    super();
  }

  public static getInstance(): MemoriesAudioManager {
    if (!MemoriesAudioManager.instance) {
      MemoriesAudioManager.instance = new MemoriesAudioManager();
    }
    return MemoriesAudioManager.instance;
  }

  public notifyInteraction(): void {
    getSharedAudioContext();
  }

  public playPageTurn(): void {
    if (this.getMuted()) return;
    playSynthNoteSequence([523.25, 659.25, 783.99], {
      stepDelaySec: 0.06,
      peakGain: 0.08,
      durationSec: 0.35,
      attackSec: 0.02,
    });
  }
}

export const memoriesAudio = MemoriesAudioManager.getInstance();
