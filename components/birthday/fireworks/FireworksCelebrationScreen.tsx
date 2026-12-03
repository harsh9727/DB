'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { FireworksStage } from '@/lib/fireworks-content';
import { useSiteContent } from '../SiteContentContext';
import { fireworksAudio } from '@/lib/fireworksAudio';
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
  const [stage, setStage] = useState<FireworksStage>('sky-intro');
  const [showFinalMessage, setShowFinalMessage] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(() => fireworksAudio.getMuted());
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Unlock Web Audio if user clicked/tapped into this screen or interacts on it
  useEffect(() => {
    const unlock = () => fireworksAudio.unlockFromGesture();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Strictly sequential 5-stage choreography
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
      {/* Stage 1 & 2 + Continuous Sky & Fireworks Layer (harmonized over Screen 1 Burgundy Theme) */}
      <FireworksSkyCanvas stage={stage} reducedMotion={reducedMotion} />

      {/* Stage 3: Pixel-Sampled Birthday Girl Photograph Reveal */}
      <PhotoRevealCanvas stage={stage} reducedMotion={reducedMotion} />

      {/* Stage 4: Particle-Formed "HAPPY BIRTHDAY" Text Reveal */}
      <TextRevealCanvas stage={stage} reducedMotion={reducedMotion} />

      {/* Stage 5: Final Romantic Message, Sound Toggle & Step 09 CTA */}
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
