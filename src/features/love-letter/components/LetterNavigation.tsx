'use client';

import React from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { fireConfetti } from '@/lib/effects/confettiBurst';
import { ArrowRight, Sparkles, Heart } from 'lucide-react';
import { RomanticButton } from '@/components/ui/RomanticButton';

interface LetterNavigationProps {
  isComplete: boolean;
  isFinalStep?: boolean;
  hasNextPage?: boolean;
  continueLabel: string;
  onContinue: () => void;
  onNextPage: () => void;
  onFinishReading: () => void;
}

/**
 * Minimal bottom navigation beneath the vintage paper card:
 * - Shows "Next Page" button while earlier pages remain (`hasNextPage`).
 * - Shows "Finish Reading ❤️" if still typing on the final page.
 * - Shows Continue CTA if more steps exist, or celebratory Happy Birthday pill if final.
 */
export function LetterNavigation({
  isComplete,
  isFinalStep = false,
  hasNextPage = false,
  continueLabel,
  onContinue,
  onNextPage,
  onFinishReading,
}: LetterNavigationProps) {
  const handleFinalCelebrate = () => {
    fireConfetti({
      particleCount: 70,
      spread: 85,
      origin: { y: 0.72 },
      colors: ['#ffd6e0', '#fb7185', '#f43f5e', '#d4af37', '#fff8f0'],
    });
  };

  return (
    <div className="relative z-30 flex items-center justify-center gap-3 px-4 py-1 min-h-[44px] select-none">
      <AnimatePresence mode="popLayout">
        {hasNextPage ? (
          <m.div
            key="next-page-controls"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="flex items-center justify-center"
          >
            <button
              type="button"
              onClick={onNextPage}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full px-6 py-2 text-xs sm:text-sm font-medium text-rose-100/95 glass-romantic hover:text-white hover:border-rose-400/40 shadow-md transition-all hover:scale-[1.03] active:scale-[0.98] cursor-pointer group"
            >
              <span>Next Page</span>
              <ArrowRight className="h-3.5 w-3.5 text-champagne-gold transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
          </m.div>
        ) : !isComplete ? (
          <m.div
            key="finish-reading-controls"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="flex items-center justify-center"
          >
            <button
              type="button"
              onClick={onFinishReading}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 py-2 text-xs sm:text-sm font-medium text-rose-100/95 glass-romantic hover:text-white hover:border-rose-400/40 shadow-md transition-all hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-champagne-gold" />
              <span>Finish Reading ❤️</span>
            </button>
          </m.div>
        ) : isFinalStep ? (
          <m.div
            key="completed-final"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="flex items-center justify-center"
          >
            <RomanticButton
              onClick={handleFinalCelebrate}
              size="md"
              hoverScale={1.03}
              className="max-w-[92vw] text-xs sm:text-sm"
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current animate-heart-pulse" />
                <span>Happy Birthday Forever ❤️</span>
                <Sparkles className="h-3.5 w-3.5 text-champagne-light" />
              </span>
            </RomanticButton>
          </m.div>
        ) : (
          <m.div
            key="completed-controls"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="flex items-center justify-center"
          >
            <RomanticButton
              onClick={onContinue}
              size="md"
              hoverScale={1.03}
              className="max-w-[92vw] text-xs sm:text-sm"
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                {continueLabel}
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </RomanticButton>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
