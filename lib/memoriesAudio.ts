/**
 * Memories Audio Engine
 * Handles custom background music playback, video ducking/pausing, transition chimes,
 * and a gentle Web Audio API romantic arpeggio fallback if no external MP3 track is present.
 */

class MemoriesAudioManager {
  private static instance: MemoriesAudioManager;
  private bgAudio: HTMLAudioElement | null = null;
  private currentSrc: string = '';
  private isMuted: boolean = false;
  private isPausedForVideo: boolean = false;
  private isWallActive: boolean = false;
  private audioCtx: AudioContext | null = null;
  private synthLoopId: number | null = null;
  private synthNoteIndex: number = 0;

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

  private stopSynthBackground(): void {
    if (typeof window === 'undefined') return;
    if (this.synthLoopId !== null) {
      window.clearInterval(this.synthLoopId);
      this.synthLoopId = null;
    }
  }

  private startSynthBackground(): void {
    if (typeof window === 'undefined' || this.isMuted || this.isPausedForVideo || !this.isWallActive) {
      return;
    }
    if (this.synthLoopId !== null) return;

    const melody = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0];

    const playSoftNote = () => {
      if (this.isMuted || this.isPausedForVideo || !this.isWallActive) return;
      const ctx = this.getAudioContext();
      if (!ctx || ctx.state !== 'running') return;

      const freq = melody[this.synthNoteIndex % melody.length];
      this.synthNoteIndex += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 1.2);
    };

    playSoftNote();
    this.synthLoopId = window.setInterval(playSoftNote, 820);
  }

  public notifyInteraction(): void {
    const ctx = this.getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (this.isWallActive && !this.isMuted && !this.isPausedForVideo) {
      if (this.bgAudio && this.bgAudio.paused && !this.bgAudio.error) {
        this.bgAudio.play().catch(() => {
          this.startSynthBackground();
        });
      }
    }
  }

  public playBackgroundMusic(src = '/audio/memories-background.mp3'): void {
    if (typeof window === 'undefined') return;
    this.isWallActive = true;
    this.isPausedForVideo = false;
    if (this.isMuted) return;

    const targetSrc = src.trim() || '/audio/memories-background.mp3';

    try {
      if (!this.bgAudio || this.currentSrc !== targetSrc) {
        if (this.bgAudio) {
          this.bgAudio.pause();
        }
        this.currentSrc = targetSrc;
        this.bgAudio = new Audio(targetSrc);
        this.bgAudio.loop = true;
        this.bgAudio.volume = 0.35;
        this.bgAudio.addEventListener('error', () => {
          this.startSynthBackground();
        });
      }

      this.bgAudio.muted = this.isMuted;
      this.bgAudio.play().then(() => {
        this.stopSynthBackground();
      }).catch(() => {
        this.startSynthBackground();
      });
    } catch {
      this.startSynthBackground();
    }
  }

  public pauseBackgroundMusic(): void {
    this.isWallActive = false;
    this.stopSynthBackground();
    if (this.bgAudio) {
      this.bgAudio.pause();
    }
  }

  public pauseForVideo(): void {
    this.isPausedForVideo = true;
    this.stopSynthBackground();
    if (this.bgAudio && !this.bgAudio.paused) {
      this.bgAudio.pause();
    }
  }

  public resumeAfterVideo(): void {
    this.isPausedForVideo = false;
    if (!this.isWallActive || this.isMuted) return;

    if (this.bgAudio && !this.bgAudio.error) {
      this.bgAudio.play().catch(() => {
        this.startSynthBackground();
      });
    } else {
      this.startSynthBackground();
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopSynthBackground();
      if (this.bgAudio) {
        this.bgAudio.muted = true;
      }
    } else {
      const ctx = this.getAudioContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (this.bgAudio) {
        this.bgAudio.muted = false;
      }
      if (this.isWallActive && !this.isPausedForVideo) {
        if (this.bgAudio && !this.bgAudio.error) {
          this.bgAudio.play().catch(() => {
            this.startSynthBackground();
          });
        } else {
          this.startSynthBackground();
        }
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
