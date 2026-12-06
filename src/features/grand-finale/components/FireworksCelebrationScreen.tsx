'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSiteContent } from '@/hooks/useSiteContent';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { FireworksStage } from '../constants/fireworksConfig';
import { fireworksAudio } from '../utils/fireworksAudio';
import { FireworksSkyCanvas } from './FireworksSkyCanvas';
import { PhotoRevealCanvas } from './PhotoRevealCanvas';
import { TextRevealCanvas } from './TextRevealCanvas';
import { FireworksOverlayUI } from './FireworksOverlayUI';

interface FireworksCelebrationScreenProps {
  onNext: () => void;
}

/**
 * STEP 08: Midnight Fireworks Celebration 🎆❤️
 * Orchestrates the 5 strictly sequential stages:
 * 1. Night Sky Introduction (`sky-intro`)
 * 2. Realistic Fireworks Celebration (`fireworks-show`)
 * 3. Birthday Girl Photograph Pixel-Particle Reveal (`photo-reveal`)
 * 4. "HAPPY BIRTHDAY" Firework-Sparkle Text Reveal (`text-reveal`)
 * 5. Grand Celebration & Romantic Final Message (`grand-finale`) -> unlocks Step 09
 */
export function FireworksCelebrationScreen({ onNext }: FireworksCelebrationScreenProps) {
  const { fireworks } = useSiteContent();
  const reducedMotion = useReducedMotion();
  const [stage, setStage] = useState<FireworksStage>('sky-intro');
  const [showFinalMessage, setShowFinalMessage] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(() => fireworksAudio.getMuted());

  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const unlock = () => fireworksAudio.unlockFromGesture();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const scheduleStep = (delayMs: number, action: () => void): Promise<void> =>
      new Promise((resolve) => {
        const id = window.setTimeout(() => {
          if (cancelled) return;
          action();
          resolve();
        }, delayMs);
        timersRef.current.push(id);
      });

    const runTimeline = async () => {
      const t = fireworks.timings;

      await scheduleStep(reducedMotion ? 500 : t.skyIntroMs, () => {
        setStage('fireworks-show');
      });

      await scheduleStep(reducedMotion ? 600 : t.fireworksShowMs, () => {
        setStage('photo-reveal');
      });

      await scheduleStep(reducedMotion ? 900 : t.photoRevealMs, () => {
        setStage('text-reveal');
      });

      await scheduleStep(reducedMotion ? 900 : t.textRevealMs, () => {
        setStage('grand-finale');
        fireworksAudio.playGrandFinale().catch(() => {});
      });

      await scheduleStep(reducedMotion ? 300 : t.finaleMessageDelayMs, () => {
        setShowFinalMessage(true);
      });
    };

    runTimeline().catch(() => {});

    return () => {
      cancelled = true;
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [reducedMotion, fireworks.timings]);

  const handleToggleMute = useCallback(() => {
    setIsMuted(fireworksAudio.toggleMute());
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-transparent select-none">
      <FireworksSkyCanvas stage={stage} reducedMotion={reducedMotion} />
      <PhotoRevealCanvas stage={stage} reducedMotion={reducedMotion} />
      <TextRevealCanvas stage={stage} reducedMotion={reducedMotion} />
      <FireworksOverlayUI
        stage={stage}
        showFinalMessage={showFinalMessage}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onContinue={onNext}
      />
    </div>
  );
}
