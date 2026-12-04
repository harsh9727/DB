'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, Volume2, VolumeX } from 'lucide-react';
import { useSiteContent } from '../SiteContentContext';

interface GiftNavigationProps {
  onContinue: () => void;
  onBack?: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

/**
 * Bottom navigation bar rendered after the gift surprise has been revealed:
 * - Minimal Back button to return to Step 06
 * - Primary "One More Surprise 💗" CTA button to unlock Step 08
 * - Mute/Unmute audio toggle
 */
export function GiftNavigation({
  onContinue,
  onBack,
  isMuted,
  onToggleMute,
}: GiftNavigationProps) {
  const { gift } = useSiteContent();
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35, duration: 0.55 }}
      className="relative z-30 flex flex-wrap items-center justify-center gap-2 sm:gap-3.5 px-3 select-none"
    >
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-rose-200/90 glass-romantic hover:text-white hover:border-rose-400/40 transition-all cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>{gift.backButtonLabel}</span>
        </button>
      )}

      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
        onClick={onContinue}
        className="btn-romantic group relative inline-flex min-h-[46px] max-w-full items-center gap-2 overflow-hidden rounded-full px-6 sm:px-9 py-2.5 sm:py-3 text-xs sm:text-sm md:text-base font-semibold text-white shadow-xl cursor-pointer"
      >
        <span className="relative z-10 flex items-center gap-2 whitespace-nowrap">
          <span>{gift.continueButtonLabel}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
        <div className="pointer-events-none absolute inset-0 -translate-x-full rounded-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
      </motion.button>

      <button
        type="button"
        onClick={onToggleMute}
        aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-rose-200/90 glass-romantic hover:text-white hover:border-rose-400/40 transition-all cursor-pointer"
      >
        {isMuted ? (
          <VolumeX className="h-3.5 w-3.5 text-rose-400" />
        ) : (
          <Volume2 className="h-3.5 w-3.5 text-champagne-gold" />
        )}
        <span className="text-[11px]">{isMuted ? 'Muted' : 'Sound'}</span>
      </button>
    </motion.div>
  );
}
