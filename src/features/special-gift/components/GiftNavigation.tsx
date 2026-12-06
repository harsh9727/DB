'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import { useSiteContent } from '@/hooks/useSiteContent';
import { RomanticButton } from '@/components/ui/RomanticButton';
import { SoundToggleButton } from '@/components/ui/SoundToggleButton';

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

      <RomanticButton onClick={onContinue}>
        <span className="whitespace-nowrap">{gift.continueButtonLabel}</span>
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
      </RomanticButton>

      <SoundToggleButton isMuted={isMuted} onToggle={onToggleMute} variant="inline" />
    </motion.div>
  );
}
