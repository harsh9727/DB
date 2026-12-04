'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { GiftStage } from '@/lib/gift-content';
import { giftAudio } from '@/lib/giftAudio';
import { GiftIntro } from './GiftIntro';
import { GiftCelebration } from './GiftCelebration';
import { GiftSurpriseReveal } from './GiftSurpriseReveal';
import { GiftNavigation } from './GiftNavigation';

interface OneSpecialGiftScreenProps {
  onNext: () => void;
  onBack?: () => void;
}

/**
 * STEP 07: ONE SPECIAL GIFT 🎁
 * Orchestrates the 3D gift-opening sequence:
 * 1. Gift introduction & floating 3D blush-pink box (`intro`)
 * 2. Interactive ribbon & bow removal (`ribbon-untying`)
 * 3. Independent 3D lid hinge opening + golden light & sparkle emergence (`lid-opening`)
 * 4. Surprise reveal (local photo, message, optional video) + celebration + Step 08 unlock (`revealed`)
 */
export function OneSpecialGiftScreen({ onNext, onBack }: OneSpecialGiftScreenProps) {
  const [stage, setStage] = useState<GiftStage>('intro');
  const [isMuted, setIsMuted] = useState<boolean>(() => giftAudio.getMuted());
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);
  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Clear scheduled transition timeouts on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = giftAudio.toggleMute();
    setIsMuted(nextMuted);
  }, []);

  const handleTapGift = useCallback(() => {
    if (stage !== 'intro') return;

    const scheduleStep = (delayMs: number, action: () => void): Promise<void> =>
      new Promise((resolve) => {
        const id = window.setTimeout(() => {
          if (!isMountedRef.current) return;
          action();
          resolve();
        }, delayMs);
        timersRef.current.push(id);
      });

    const runSequence = async () => {
      // Ribbon & Bow Removal (existing animation preserved)
      setStage('ribbon-untying');
      giftAudio.playGiftOpen().catch(() => {});

      await scheduleStep(reducedMotion ? 250 : 950, () => {
        // PHASE 1: Gift Box Lid Opens + Golden Light Emerges
        setStage('lid-opening');
        giftAudio.playMagicalReveal();
      });

      await scheduleStep(reducedMotion ? 350 : 1150, () => {
        // PHASE 2: Gift Emerges Bottom-to-Top from inside box (1.8-2.2s -> 2.0s)
        setStage('gift-emerging');
      });

      await scheduleStep(reducedMotion ? 350 : 2000, () => {
        // PHASE 3: Floating Pause above box (0.4-0.6s -> 0.5s)
        setStage('gift-pausing');
      });

      await scheduleStep(reducedMotion ? 150 : 500, () => {
        // PHASE 4: Smooth 360-degree 3D Y-axis Rotation (3-4s -> 3.4s)
        setStage('gift-rotating');
      });

      await scheduleStep(reducedMotion ? 250 : 3400, () => {
        // PHASE 5a: Smooth Final Settling & Golden Glow (0.5-0.8s -> 0.65s)
        setStage('gift-settling');
      });

      await scheduleStep(reducedMotion ? 200 : 650, () => {
        // PHASE 5b: Reveal Surprise Keepsake Content & Celebration
        setStage('revealed');
        giftAudio.playCelebration().catch(() => {});
      });
    };

    runSequence().catch(() => {});
  }, [stage, reducedMotion]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-transparent select-none">
      <AnimatePresence mode="wait">
        {stage !== 'revealed' ? (
          <GiftIntro
            key="gift-unwrapping-stage"
            stage={stage}
            onTapGift={handleTapGift}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            reducedMotion={reducedMotion}
          />
        ) : (
          <motion.div
            key="gift-revealed-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
            style={{
              paddingTop: 'max(3.6rem, calc(env(safe-area-inset-top) + 3.1rem))',
              paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
            }}
            className="relative flex h-full w-full flex-col items-center justify-between px-3.5 sm:px-8 overflow-y-auto overflow-x-hidden"
          >
            {/* Warm golden & blush pink celebration glow harmonized with Screen 1 background */}
            <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[min(90vw,480px)] w-[min(90vw,480px)] sm:h-[620px] sm:w-[620px] rounded-full bg-[radial-gradient(circle_at_center,_rgba(255,228,230,0.18)_0%,_rgba(251,191,36,0.14)_35%,_transparent_72%)] blur-2xl" />
            </div>

            {/* Celebration Heading */}
            <div className="relative z-20 flex-shrink-0 pt-1">
              <GiftCelebration reducedMotion={reducedMotion} />
            </div>

            {/* Surprise Keepsake Card (Photo + Message + Optional Video) */}
            <div className="relative z-20 flex flex-1 items-center justify-center w-full min-h-0 py-2">
              <GiftSurpriseReveal />
            </div>

            {/* Navigation: Back + "One More Surprise 💗" + Sound Toggle */}
            <div className="relative z-30 flex-shrink-0 pt-1">
              <GiftNavigation
                onContinue={onNext}
                onBack={onBack}
                isMuted={isMuted}
                onToggleMute={handleToggleMute}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
