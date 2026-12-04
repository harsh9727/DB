'use client';

import React from 'react';
import { Heart, Sparkles } from 'lucide-react';

interface FloatingMiniHeart {
  id: number;
  className: string;
  sizeClass: string;
  delay: string;
}

interface SubtleSparkle {
  id: number;
  className: string;
  delay: string;
}

const TINY_HEARTS: FloatingMiniHeart[] = [
  { id: 1, className: 'top-[26%] left-[18%] sm:left-[24%]', sizeClass: 'h-3 w-3', delay: '0s' },
  { id: 2, className: 'top-[32%] right-[17%] sm:right-[23%]', sizeClass: 'h-3.5 w-3.5', delay: '3.4s' },
  { id: 3, className: 'bottom-[24%] left-[24%] sm:left-[30%]', sizeClass: 'h-2.5 w-2.5', delay: '6.2s' },
];

const SUBTLE_SPARKLES: SubtleSparkle[] = [
  { id: 1, className: 'top-[22%] right-[28%]', delay: '0.4s' },
  { id: 2, className: 'bottom-[28%] right-[22%]', delay: '1.8s' },
  { id: 3, className: 'top-[48%] left-[12%] sm:left-[18%]', delay: '2.9s' },
  { id: 4, className: 'bottom-[20%] left-[48%]', delay: '1.1s' },
];

/**
 * Minimal atmospheric accents for the Final Thank You screen:
 * soft center light halo, 3 slow floating hearts, and 4 quiet sparkles.
 */
export function ThankYouDecorations() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Subtle warm radial light glow behind center message */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[380px] w-[380px] sm:h-[520px] sm:w-[520px] rounded-full bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.88)_0%,_rgba(253,228,220,0.45)_45%,_transparent_75%)] blur-2xl" />

      {/* Soft blush accent halo */}
      <div className="absolute top-[46%] left-1/2 -translate-x-1/2 -translate-y-1/2 h-56 w-72 sm:h-72 sm:w-96 rounded-full bg-rose-200/25 blur-3xl" />

      {/* 3 tiny slowly floating hearts */}
      {TINY_HEARTS.map((item) => (
        <div
          key={item.id}
          style={{ animationDelay: item.delay }}
          className={`absolute ${item.className} text-rose-300/65 animate-thankyou-float`}
        >
          <Heart className={`${item.sizeClass} fill-current`} />
        </div>
      ))}

      {/* Minimal gentle sparkles */}
      {SUBTLE_SPARKLES.map((item) => (
        <div
          key={item.id}
          style={{ animationDelay: item.delay }}
          className={`absolute ${item.className} text-[#d6a298]/70 animate-thankyou-sparkle`}
        >
          <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </div>
      ))}
    </div>
  );
}
