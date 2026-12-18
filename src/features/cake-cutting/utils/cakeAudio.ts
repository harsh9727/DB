'use client';

import {
  StepAudioController,
  playSynthNoiseBurst,
  playSynthNoteSequence,
  playSynthSweep,
} from '@/lib/audio/soundEngine';

class CakeSoundEffects extends StepAudioController {
  public async playCandleLighting(): Promise<void> {
    if (this.getMuted()) return;
    if (await this.playTrack('/audio/candle-lighting.mp3', 0.6)) return;

    playSynthSweep({
      type: 'triangle',
      startFreq: 320,
      endFreq: 580,
      sweepDurationSec: 0.3,
      releaseDurationSec: 0.6,
      peakGain: 0.3,
      attackSec: 0.08,
    });
  }

  public async playCandleBlowing(): Promise<void> {
    if (this.getMuted()) return;
    if (await this.playTrack('/audio/candle-blowing.mp3', 0.6)) return;

    playSynthNoiseBurst({
      durationSec: 0.8,
      startCutoffHz: 400,
      endCutoffHz: 150,
      peakGain: 0.4,
      envelope: 'sine',
    });
  }

  public async playKnifeCutting(): Promise<void> {
    if (this.getMuted()) return;
    if (await this.playTrack('/audio/knife-cutting.mp3', 0.6)) return;

    playSynthSweep({
      type: 'sine',
      startFreq: 260,
      endFreq: 140,
      sweepDurationSec: 0.4,
      releaseDurationSec: 0.4,
      peakGain: 0.15,
      attackSec: 0.01,
    });
  }

  public async playCelebration(): Promise<void> {
    if (this.getMuted()) return;
    if (await this.playTrack('/audio/celebration.mp3', 0.6)) return;

    playSynthNoteSequence([523.25, 659.25, 783.99, 1046.5], {
      stepDelaySec: 0.12,
      peakGain: 0.2,
      durationSec: 1.2,
    });
  }
}

export const cakeAudio = new CakeSoundEffects();
