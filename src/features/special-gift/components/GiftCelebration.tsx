'use client';

import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { fireSideConfetti } from '@/lib/effects/confettiBurst';
import { Sparkles, Heart } from 'lucide-react';
import { useSiteContent } from '@/hooks/useSiteContent';

interface GiftCelebrationProps {
  reducedMotion?: boolean;
}

/**
 * Celebration banner & golden/blush confetti burst shown when the gift surprise opens.
 */
export function GiftCelebration({ reducedMotion = false }: GiftCelebrationProps) {
  const { gift } = useSiteContent();
  useEffect(() => {
    if (reducedMotion) return;
    return fireSideConfetti({
      durationMs: 1400,
      initialBurstCount: 60,
      particleCount: 2,
      spread: 50,
      originXOffset: 0.12,
      originY: 0.68,
    });
  }, [reducedMotion]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-20 flex flex-col items-center text-center px-3"
    >
      <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-champagne/35 bg-burgundy-deep/75 px-3.5 py-1 text-[11px] sm:text-xs font-medium text-champagne shadow-inner">
        <Sparkles className="h-3 w-3 text-champagne-gold animate-sparkle" />
        <span>Unwrapped With Love</span>
        <Heart className="h-3 w-3 text-rose-400 fill-current" />
      </div>

      <h1 className="font-playfair italic text-xl sm:text-3xl lg:text-4xl font-semibold tracking-normal text-cream-50 leading-tight text-glow">
        {gift.celebrationHeading}
      </h1>
    </motion.div>
  );
}
