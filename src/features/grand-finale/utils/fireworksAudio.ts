'use client';

import {
  StepAudioController,
  getSharedAudioContext,
  playSynthNoiseBurst,
  playSynthNoteSequence,
  playSynthSweep,
  tryPlayAudioFile,
} from '@/lib/audio/soundEngine';
import { FIREWORKS_CONFIG } from '../constants/fireworksConfig';

/**
 * Audio Engine for STEP 08: Midnight Fireworks Celebration
 */
class FireworksSoundManager extends StepAudioController {
  private static instance: FireworksSoundManager;
  private hasUserInteracted = false;
  private lastLaunchAt = 0;
  private lastExplosionAt = 0;

  private constructor() {
    super();
  }

  public static getInstance(): FireworksSoundManager {
    if (!FireworksSoundManager.instance) {
      FireworksSoundManager.instance = new FireworksSoundManager();
    }
    return FireworksSoundManager.instance;
  }

  public unlockFromGesture(): void {
    this.hasUserInteracted = true;
    getSharedAudioContext();
  }

  public override toggleMute(): boolean {
    this.hasUserInteracted = true;
    const muted = super.toggleMute();
    if (!muted) {
      this.unlockFromGesture();
    }
    return muted;
  }

  public async playLaunch(): Promise<void> {
    if (this.getMuted() || !this.hasUserInteracted) return;
    const nowMs = Date.now();
    if (nowMs - this.lastLaunchAt < 380) return;
    this.lastLaunchAt = nowMs;

    const played = await tryPlayAudioFile(FIREWORKS_CONFIG.audio.launchUrl, {
      volume: 0.22,
      muted: this.getMuted(),
    });
    if (played) return;

    playSynthSweep({
      type: 'sine',
      startFreq: 380,
      endFreq: 1020,
      sweepDurationSec: 0.45,
      releaseDurationSec: 0.48,
      peakGain: 0.045,
      attackSec: 0.08,
    });
  }

  public async playExplosion(isGrandFinale = false): Promise<void> {
    if (this.getMuted() || !this.hasUserInteracted) return;
    const nowMs = Date.now();
    if (!isGrandFinale && nowMs - this.lastExplosionAt < 280) return;
    this.lastExplosionAt = nowMs;

    const played = await tryPlayAudioFile(FIREWORKS_CONFIG.audio.explosionUrl, {
      volume: isGrandFinale ? 0.52 : 0.3,
      muted: this.getMuted(),
    });
    if (played) return;

    const dur = isGrandFinale ? 0.9 : 0.55;
    playSynthNoiseBurst({
      durationSec: dur,
      startCutoffHz: isGrandFinale ? 900 : 620,
      endCutoffHz: 160,
      peakGain: isGrandFinale ? 0.24 : 0.14,
      envelope: 'exp',
    });
  }

  public async playGrandFinale(): Promise<void> {
    if (this.getMuted() || !this.hasUserInteracted) return;

    await this.playExplosion(true);
    const played = await tryPlayAudioFile(FIREWORKS_CONFIG.audio.celebrationUrl, {
      volume: 0.36,
      muted: this.getMuted(),
    });
    if (played) return;

    playSynthNoteSequence([523.25, 659.25, 783.99, 1046.5], {
      type: 'sine',
      stepDelaySec: 0.08,
      peakGain: 0.09,
      durationSec: 1.4,
      attackSec: 0.04,
    });
  }
}

export const fireworksAudio = FireworksSoundManager.getInstance();
