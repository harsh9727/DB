'use client';

import React from 'react';
import { m } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useSiteContent } from '@/hooks/useSiteContent';
import { RomanticButton } from '@/components/ui/RomanticButton';
import { SoundToggleButton } from '@/components/ui/SoundToggleButton';

interface GiftNavigationProps {
  onContinue: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

/**
 * Bottom navigation bar rendered after the gift surprise has been revealed:
 * - Primary CTA button to unlock the next surprise step
 * - Mute/Unmute audio toggle
 */
export function GiftNavigation({
  onContinue,
  isMuted,
  onToggleMute,
}: GiftNavigationProps) {
  const { gift } = useSiteContent();
  return (
    <m.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35, duration: 0.55 }}
      className="relative z-30 flex flex-wrap items-center justify-center gap-2 sm:gap-3.5 px-3 select-none"
    >
      <RomanticButton onClick={onContinue}>
        <span className="whitespace-nowrap">{gift.continueButtonLabel}</span>
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
      </RomanticButton>

      <SoundToggleButton isMuted={isMuted} onToggle={onToggleMute} variant="inline" />
    </m.div>
  );
}
