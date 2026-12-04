'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

interface ThankYouHeartProps {
  reducedMotion?: boolean;
}

/**
 * Centered romantic heart emblem with a slow, gentle heartbeat animation
 * and 2 tiny companion floating hearts.
 */
export function ThankYouHeart({ reducedMotion = false }: ThankYouHeartProps) {
  return (
    <motion.div
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.88 }}
      animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
      className="relative mb-5 sm:mb-6 flex items-center justify-center"
    >
      {/* Subtle warm blush backdrop glow */}
      <div className="pointer-events-none absolute h-20 w-20 rounded-full bg-rose-200/50 blur-xl" />

      {/* Tiny companion hearts */}
      <Heart
        className="pointer-events-none absolute -top-2 -left-4 h-3 w-3 text-rose-300/75 fill-current animate-thankyou-sparkle"
        aria-hidden="true"
      />
      <Heart
        style={{ animationDelay: '1.4s' }}
        className="pointer-events-none absolute -bottom-1 -right-4 h-2.5 w-2.5 text-[#d49a94]/80 fill-current animate-thankyou-sparkle"
        aria-hidden="true"
      />

      {/* Main Heart with gentle slow heartbeat */}
      <div className="relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#fff9f7] to-[#fde5e1] border border-[#efc4be]/60 shadow-[0_8px_28px_rgba(196,118,125,0.16)]">
        <Heart
          className={`h-7 w-7 sm:h-8 sm:w-8 text-[#c96775] fill-[#d97c88] ${
            reducedMotion ? '' : 'animate-thankyou-heartbeat'
          }`}
        />
      </div>
    </motion.div>
  );
}
