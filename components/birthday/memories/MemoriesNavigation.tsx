'use client';

import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useSiteContent } from '../SiteContentContext';

interface MemoriesNavigationProps {
  onContinue: () => void;
}

export function MemoriesNavigation({ onContinue }: MemoriesNavigationProps) {
  const { memories } = useSiteContent();
  return (
    <div className="relative z-30 flex flex-col items-center gap-1.5 px-3 select-none text-center">
      <button
        onClick={onContinue}
        className="btn-romantic group relative inline-flex min-h-[46px] max-w-[92vw] items-center justify-center gap-2 overflow-hidden rounded-full px-6 sm:px-9 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-white shadow-xl hover:scale-103 transition-all cursor-pointer"
      >
        <span className="relative z-10 flex items-center gap-2 whitespace-nowrap">
          {memories.continueButtonLabel}
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
        <div className="pointer-events-none absolute inset-0 -translate-x-full rounded-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
      </button>

      <span className="text-[10px] sm:text-[11px] text-rose-200/85 font-sans tracking-wide flex items-center justify-center gap-1">
        <Sparkles className="h-2.5 w-2.5 flex-shrink-0 text-champagne-gold" />
        <span>Scroll, drag, or tap any photo/video to relive the memory</span>
      </span>
    </div>
  );
}
