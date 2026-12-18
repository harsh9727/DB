'use client';

import React from 'react';
import { m } from 'framer-motion';
import { Check, Heart } from 'lucide-react';

interface QuizOptionCardProps {
  label: string;
  text: string;
  isHighlighted: boolean;
  isShaking: boolean;
  wasWrongAttempt: boolean;
  disabled: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}

/**
 * Interactive romantic quiz answer option card with shake, glow, and heart confirmation states.
 */
export function QuizOptionCard({
  label,
  text,
  isHighlighted,
  isShaking,
  wasWrongAttempt,
  disabled,
  reducedMotion,
  onSelect,
}: QuizOptionCardProps) {
  return (
    <m.button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      whileHover={disabled ? undefined : { scale: 1.02, y: -2 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      animate={
        isShaking && !reducedMotion
          ? { x: [0, -9, 9, -6, 6, -3, 3, 0] }
          : { x: 0 }
      }
      transition={
        isShaking ? { duration: 0.45, ease: 'easeInOut' } : { duration: 0.2 }
      }
      className={`group relative flex min-h-[48px] items-center gap-2.5 sm:gap-3 rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3.5 text-left transition-all duration-200 border ${
        isHighlighted
          ? 'border-champagne-gold bg-gradient-to-r from-rose-500/40 via-blush-400/30 to-champagne/25 shadow-[0_0_24px_rgba(244,63,94,0.45),0_0_16px_rgba(212,175,55,0.3)] text-white'
          : isShaking || wasWrongAttempt
          ? 'border-rose-400/45 bg-burgundy-950/75 text-rose-200/75'
          : 'border-rose-300/25 bg-burgundy-950/55 hover:border-blush-300/60 hover:bg-rose-500/15 text-cream-100 shadow-md'
      } ${disabled ? 'cursor-default' : 'cursor-pointer'}`}
    >
      <span
        className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
          isHighlighted
            ? 'bg-gradient-to-tr from-rose-500 to-champagne-gold text-white shadow-md'
            : 'bg-rose-400/20 text-blush-200 border border-rose-300/30 group-hover:bg-rose-500/35 group-hover:text-white'
        }`}
      >
        {isHighlighted ? <Check className="h-4 w-4" /> : label}
      </span>

      <span className="flex-1 text-xs sm:text-sm font-normal leading-snug">
        {text}
      </span>

      {isHighlighted && (
        <m.span
          initial={{ scale: 0, rotate: -15 }}
          animate={{ scale: [0, 1.3, 1], rotate: 0 }}
          transition={{ duration: 0.4 }}
          className="flex-shrink-0 text-rose-300"
        >
          <Heart className="h-4 w-4 fill-current drop-shadow" />
        </m.span>
      )}
    </m.button>
  );
}
