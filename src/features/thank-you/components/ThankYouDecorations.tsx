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
 * Minimal atmospheric accents for the Final Thank You screen,
 * harmonized with the Screen 1 romantic burgundy velvet backdrop.
 */
export function ThankYouDecorations() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Subtle warm radial rose-gold halo behind center message */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[min(86vw,380px)] w-[min(86vw,380px)] sm:h-[520px] sm:w-[520px] rounded-full bg-[radial-gradient(circle_at_center,_rgba(244,63,94,0.16)_0%,_rgba(230,198,135,0.08)_45%,_transparent_75%)] blur-2xl" />

      {/* 3 tiny slowly floating hearts */}
      {TINY_HEARTS.map((item) => (
        <div
          key={item.id}
          style={{ animationDelay: item.delay }}
          className={`absolute ${item.className} text-rose-300/45 animate-thankyou-float`}
        >
          <Heart className={`${item.sizeClass} fill-current`} />
        </div>
      ))}

      {/* Minimal gentle sparkles */}
      {SUBTLE_SPARKLES.map((item) => (
        <div
          key={item.id}
          style={{ animationDelay: item.delay }}
          className={`absolute ${item.className} text-champagne/55 animate-thankyou-sparkle`}
        >
          <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </div>
      ))}
    </div>
  );
}
