'use client';

import {
  StepAudioController,
  playSynthNoteSequence,
  playSynthSweep,
} from '@/lib/audio/soundEngine';
import { QUIZ_CONTENT } from '../constants/quizContent';

/**
 * Audio feedback manager for STEP 05: How Well Do You Know Us?
 */
class QuizSoundManager extends StepAudioController {
  private static instance: QuizSoundManager;

  private constructor() {
    super();
  }

  public static getInstance(): QuizSoundManager {
    if (!QuizSoundManager.instance) {
      QuizSoundManager.instance = new QuizSoundManager();
    }
    return QuizSoundManager.instance;
  }

  public async playSuccess(): Promise<void> {
    if (this.getMuted()) return;
    if (await this.playTrack(QUIZ_CONTENT.audio.successUrl, 0.45)) return;

    playSynthNoteSequence([587.33, 880], {
      stepDelaySec: 0.08,
      peakGain: 0.14,
      durationSec: 0.45,
    });
  }

  public playIncorrect(): void {
    if (this.getMuted()) return;
    playSynthSweep({
      type: 'triangle',
      startFreq: 280,
      endFreq: 200,
      sweepDurationSec: 0.16,
      releaseDurationSec: 0.2,
      peakGain: 0.1,
      attackSec: 0.02,
    });
  }

  public async playCelebration(): Promise<void> {
    if (this.getMuted()) return;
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
