'use client';

import React from 'react';
import { Mail, Heart, Sparkles, ChevronLeft } from 'lucide-react';

interface LetterGatewayScreenProps {
  onBack?: () => void;
}

/**
 * STEP 06: A Letter From My Heart 💌 (Gateway architecture)
 * Unlocks only after completing Step 05: Memories With You ❤️
 */
export function LetterGatewayScreen({ onBack }: LetterGatewayScreenProps) {
  return (
    <div className="relative flex h-full w-full items-center justify-center px-4 sm:px-6 select-none bg-transparent">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-rose-500/20 blur-3xl" />
      </div>

      {/* Main Glass Gateway Card */}
      <div className="glass-romantic-card relative z-20 mx-auto w-full max-w-xl rounded-3xl p-7 sm:p-10 text-center shadow-2xl border border-rose-300/35">
        {/* Decorative Badge */}
        <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-champagne/30 bg-burgundy-deep/70 px-4 py-1.5 text-xs sm:text-sm font-medium text-champagne shadow-inner">
          <Sparkles className="h-3.5 w-3.5 text-champagne-gold animate-spin-slow" />
          <span>Final Chapter • Step 06 Unlocked</span>
          <Heart className="h-3.5 w-3.5 text-rose-400 fill-current" />
        </div>

        {/* Envelope Icon Badge */}
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-400 text-white shadow-lg shadow-rose-500/30 animate-heart-pulse">
          <Mail className="h-8 w-8" />
        </div>

        {/* Heading */}
        <h1 className="mb-2 font-playfair italic text-3xl sm:text-4xl font-semibold tracking-normal text-cream-50 leading-tight text-glow">
          A Letter From My Heart 💌
        </h1>

        {/* Ornamental Divider */}
        <div className="my-4 flex items-center justify-center gap-3">
          <div className="h-px w-16 sm:w-24 bg-gradient-to-r from-transparent via-rose-400/50 to-rose-400" />
          <Heart className="h-4.5 w-4.5 text-rose-400 fill-current" />
          <div className="h-px w-16 sm:w-24 bg-gradient-to-l from-transparent via-rose-400/50 to-rose-400" />
        </div>

        {/* Subtitle */}
        <p className="mx-auto mb-6 max-w-md text-sm sm:text-base font-light text-rose-100/90 leading-relaxed font-sans">
          You have unlocked all the memories of our journey. Now comes the most special part of this celebration — a heartfelt letter written straight from my soul to yours.
        </p>

        {/* Action Button */}
        {onBack && (
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold glass-romantic border border-rose-300/30 text-rose-100 shadow-md hover:bg-rose-500/25 transition-all cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Return to Memories Wall</span>
          </button>
        )}
      </div>
    </div>
  );
}
