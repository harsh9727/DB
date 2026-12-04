'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, Sparkles, Heart } from 'lucide-react';

interface LetterNavigationProps {
  isComplete: boolean;
  isFinalStep?: boolean;
  continueLabel: string;
  skipLabel: string;
  onContinue: () => void;
  onSkip: () => void;
}

/**
 * Minimal bottom navigation beneath the vintage paper card:
 * - Shows subtle Skip button while letter is typing.
 * - Shows Continue CTA if more steps exist, or celebratory Happy Birthday pill on Final Step 08.
 */
export function LetterNavigation({
  isComplete,
  isFinalStep = false,
  continueLabel,
  skipLabel,
  onContinue,
  onSkip,
}: LetterNavigationProps) {
  const handleFinalCelebrate = () => {
    confetti({
      particleCount: 70,
      spread: 85,
      origin: { y: 0.72 },
      colors: ['#ffd6e0', '#fb7185', '#f43f5e', '#d4af37', '#fff8f0'],
    });
  };
  return (
    <div className="relative z-30 flex items-center justify-center gap-3 px-4 py-1 min-h-[44px] select-none">
      <AnimatePresence mode="popLayout">
        {!isComplete ? (
          <motion.div
            key="typing-controls"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="flex items-center justify-center"
          >
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 py-2 text-xs font-medium text-rose-100/95 glass-romantic hover:text-white hover:border-rose-400/40 shadow-md transition-all hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-champagne-gold" />
              <span>{skipLabel}</span>
            </button>
          </motion.div>
        ) : isFinalStep ? (
          <motion.div
            key="completed-final"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="flex items-center justify-center"
          >
            <button
              type="button"
              onClick={handleFinalCelebrate}
              className="btn-romantic group relative inline-flex min-h-[44px] max-w-[92vw] items-center gap-2 overflow-hidden rounded-full px-6 sm:px-9 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xl hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer"
            >
              <span className="relative z-10 flex items-center gap-2 whitespace-nowrap">
                <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current animate-heart-pulse" />
                <span>Happy Birthday Forever ❤️</span>
                <Sparkles className="h-3.5 w-3.5 text-champagne-light" />
              </span>
              <div className="pointer-events-none absolute inset-0 -translate-x-full rounded-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="completed-controls"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="flex items-center justify-center"
          >
            <button
              type="button"
              onClick={onContinue}
              className="btn-romantic group relative inline-flex min-h-[44px] max-w-[92vw] items-center gap-2 overflow-hidden rounded-full px-6 sm:px-9 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xl hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer"
            >
              <span className="relative z-10 flex items-center gap-2 whitespace-nowrap">
                {continueLabel}
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
              <div className="pointer-events-none absolute inset-0 -translate-x-full rounded-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
