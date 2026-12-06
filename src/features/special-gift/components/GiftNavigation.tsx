'use client';

import React from 'react';
import { m } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useSiteContent } from '@/hooks/useSiteContent';
import { RomanticButton } from '@/components/ui/RomanticButton';

interface GiftNavigationProps {
  onContinue: () => void;
}

/**
 * Bottom navigation CTA rendered after the gift surprise has been revealed.
 */
export function GiftNavigation({ onContinue }: GiftNavigationProps) {
  const { gift } = useSiteContent();
  return (
    <m.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35, duration: 0.55 }}
      className="relative z-30 flex items-center justify-center px-3 select-none"
    >
      <RomanticButton
        onClick={onContinue}
        className="!min-h-[40px] sm:!min-h-[42px] px-5 sm:px-7 !py-2 text-xs sm:text-sm"
      >
        <span className="whitespace-nowrap">{gift.continueButtonLabel}</span>
        <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-300 group-hover:translate-x-1" />
      </RomanticButton>
    </m.div>
  );
}
