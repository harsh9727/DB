'use client';

import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useSiteContent } from '@/hooks/useSiteContent';
import { RomanticButton } from '@/components/ui/RomanticButton';

interface MemoriesNavigationProps {
  onContinue: () => void;
}

export function MemoriesNavigation({ onContinue }: MemoriesNavigationProps) {
  const { memories } = useSiteContent();
  return (
    <div className="relative z-30 flex flex-col items-center gap-1.5 px-3 select-none text-center">
      <RomanticButton
        onClick={onContinue}
        size="md"
        className="!min-h-[40px] sm:!min-h-[42px] max-w-[92vw] px-5 sm:px-7 !py-2 text-xs sm:text-sm"
      >
        {memories.continueButtonLabel}
        <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-300 group-hover:translate-x-1" />
      </RomanticButton>

      <span className="text-[10px] sm:text-[11px] text-rose-200/85 font-sans tracking-wide flex items-center justify-center gap-1">
        <Sparkles className="h-2.5 w-2.5 flex-shrink-0 text-champagne-gold" />
        <span>Scroll, drag, or tap any photo/video to relive the memory</span>
      </span>
    </div>
  );
}
