'use client';

import React from 'react';
import { ArrowRight, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { useSiteContent } from '../SiteContentContext';

interface MemoriesNavigationProps {
  onContinue: () => void;
  onBack?: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export function MemoriesNavigation({
  onContinue,
  isMuted,
  onToggleMute,
}: MemoriesNavigationProps) {
  const { memories } = useSiteContent();
  return (
    <>
      {/* Center: Main "Continue Our Story 💕" Action Button & Hint */}
      <div className="relative z-30 flex flex-col items-center gap-1.5 select-none">
        <button
          onClick={onContinue}
          className="btn-romantic group relative inline-flex items-center gap-2 overflow-hidden rounded-full px-7 sm:px-9 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-white shadow-xl hover:scale-103 transition-all cursor-pointer"
        >
          <span className="relative z-10 flex items-center gap-2">
            {memories.continueButtonLabel}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
          <div className="pointer-events-none absolute inset-0 -translate-x-full rounded-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
        </button>

        <span className="text-[10px] sm:text-[11px] text-rose-200/85 font-sans tracking-wide flex items-center gap-1">
          <Sparkles className="h-2.5 w-2.5 text-champagne-gold" />
          <span>Scroll, drag, or tap any photo to relive the memory</span>
        </span>
      </div>

      {/* Right Bottom Corner: Music Mute/Unmute Control */}
      <div className="absolute right-4 sm:right-6 bottom-5 sm:bottom-8 z-40 select-none">
        <button
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-rose-200/90 glass-romantic hover:text-white hover:border-rose-400/40 shadow-md hover:shadow-rose-500/20 transition-all hover:scale-105 cursor-pointer backdrop-blur-md"
        >
          {isMuted ? (
            <VolumeX className="h-3.5 w-3.5 text-rose-400" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-champagne-gold animate-pulse" />
          )}
          <span className="text-[11px] font-medium">{isMuted ? 'Muted' : 'Music'}</span>
        </button>
      </div>
    </>
  );
}
