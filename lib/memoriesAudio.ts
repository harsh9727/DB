/**
 * Memories Audio Engine
 * Handles background music playback, transition chimes, and Web Audio API synthesis
 * with graceful fallback and mute/unmute control.
 */

class MemoriesAudioManager {
  private static instance: MemoriesAudioManager;
  private bgAudio: HTMLAudioElement | null = null;
  private isMuted: boolean = false;
  private hasUserInteracted: boolean = false;
  private audioCtx: AudioContext | null = null;

  private constructor() {
    // Singleton
  }

  public static getInstance(): MemoriesAudioManager {
    if (!MemoriesAudioManager.instance) {
      MemoriesAudioManager.instance = new MemoriesAudioManager();
    }
    return MemoriesAudioManager.instance;
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  public notifyInteraction(): void {
    this.hasUserInteracted = true;
  }

  public playBackgroundMusic(src = '/audio/memories-background.mp3'): void {
    if (typeof window === 'undefined' || this.isMuted) return;

    try {
      if (!this.bgAudio) {
        this.bgAudio = new Audio(src);
        this.bgAudio.loop = true;
        this.bgAudio.volume = 0.35;
      }

      this.bgAudio.play().catch(() => {
        // Autoplay policy prevented playback, wait for explicit click
      });
    } catch {
      // Graceful fallback
    }
  }

  public pauseBackgroundMusic(): void {
    if (this.bgAudio) {
      this.bgAudio.pause();
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.bgAudio) {
      this.bgAudio.muted = this.isMuted;
      if (!this.isMuted && this.hasUserInteracted) {
        this.bgAudio.play().catch(() => {});
      }
    }
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Play page-turn sound with audio file or gentle acoustic harp arpeggio synthesis
   */
  public playPageTurn(): void {
    if (this.isMuted) return;

    try {
      const sound = new Audio('/audio/memory-transition.mp3');
      sound.volume = 0.4;
      sound.play().catch(() => {
        this.synthesizePageTurn();
      });
    } catch {
      this.synthesizePageTurn();
    }
  }

  /**
   * Delicate acoustic chime synthesized via Web Audio API
   */
  private synthesizePageTurn(): void {
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const freqs = [523.25, 659.25, 783.99];

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.06 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.36);
      });
    } catch {
      // Audio synthesis fallback
    }
  }
}

export const memoriesAudio = MemoriesAudioManager.getInstance();
