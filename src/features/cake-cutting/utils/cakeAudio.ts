'use client';

import {
  getSharedAudioContext,
  playSynthNoteSequence,
  tryPlayAudioFile,
} from '@/lib/audio/soundEngine';

class CakeSoundEffects {
  async playCandleLighting(): Promise<void> {
    if (await tryPlayAudioFile('/audio/candle-lighting.mp3', { volume: 0.6 })) return;

    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.3);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  async playCandleBlowing(): Promise<void> {
    if (await tryPlayAudioFile('/audio/candle-blowing.mp3', { volume: 0.6 })) return;

    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const bufferSize = ctx.sampleRate * 0.8;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(150, ctx.currentTime + 0.8);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  async playKnifeCutting(): Promise<void> {
    if (await tryPlayAudioFile('/audio/knife-cutting.mp3', { volume: 0.6 })) return;

    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.4);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  async playCelebration(): Promise<void> {
    if (await tryPlayAudioFile('/audio/celebration.mp3', { volume: 0.6 })) return;
    playSynthNoteSequence([523.25, 659.25, 783.99, 1046.5], {
      stepDelaySec: 0.12,
      peakGain: 0.2,
      durationSec: 1.2,
    });
  }
}

export const cakeAudio = new CakeSoundEffects();
