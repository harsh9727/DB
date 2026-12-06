'use client';

import {
  getSharedAudioContext,
  playSynthNoteSequence,
  tryPlayAudioFile,
} from '@/lib/audio/soundEngine';

/**
 * Romantic Audio Engine for the Puzzle Game.
 * Plays local audio files with automatic Web Audio API synthesis fallback.
 */
class PuzzleAudioManager {
  public playSnap(): void {
    playSynthNoteSequence([698.46, 880.0, 1046.5], {
      stepDelaySec: 0.04,
      peakGain: 0.12,
      durationSec: 0.35,
      attackSec: 0.02,
    });
  }

  public playMismatch(): void {
    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.18);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playCelebration(): void {
    tryPlayAudioFile('/audio/puzzle-complete.mp3', { volume: 0.6 })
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
