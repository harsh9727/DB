'use client';

import {
  StepAudioController,
  playSynthNoteSequence,
  playSynthSweep,
} from '@/lib/audio/soundEngine';

/**
 * Romantic Audio Engine for the Puzzle Game.
 * Plays local audio files with automatic Web Audio API synthesis fallback.
 */
class PuzzleAudioManager extends StepAudioController {
  public playSnap(): void {
    if (this.getMuted()) return;
    playSynthNoteSequence([698.46, 880.0, 1046.5], {
      stepDelaySec: 0.04,
      peakGain: 0.12,
      durationSec: 0.35,
      attackSec: 0.02,
    });
  }

  public playMismatch(): void {
    if (this.getMuted()) return;
    playSynthSweep({
      type: 'triangle',
      startFreq: 220,
      endFreq: 140,
      sweepDurationSec: 0.18,
      releaseDurationSec: 0.18,
      peakGain: 0.08,
      attackSec: 0.01,
    });
  }

  public playCelebration(): void {
    if (this.getMuted()) return;
    this.playTrack('/audio/puzzle-complete.mp3', 0.6)
      .then((played) => {
        if (!played) {
          playSynthNoteSequence(
            [261.63, 329.63, 392.0, 493.88, 523.25, 659.25, 783.99, 1046.5],
            { stepDelaySec: 0.09, peakGain: 0.15, durationSec: 0.7 }
          );
        }
      })
      .catch(() => {});
  }
}

export const puzzleAudio = new PuzzleAudioManager();
