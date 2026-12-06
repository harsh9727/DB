'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useSiteContent } from '@/hooks/useSiteContent';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ThankYouDecorations } from './ThankYouDecorations';
import { ThankYouHeart } from './ThankYouHeart';

/**
 * FINAL SCREEN – A SIMPLE THANK YOU ❤️
 * Peaceful, minimal, elegant closing screen inheriting the Screen 1 burgundy
 * velvet romantic background theme with gentle cream, blush & rose-gold typography.
 */
export function ThankYouScreen() {
  const { thankyou } = useSiteContent();
  const reducedMotion = useReducedMotion();

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      aria-label="Thank You"
      style={{
        paddingTop: 'max(2rem, env(safe-area-inset-top))',
        paddingBottom: 'max(2rem, env(safe-area-inset-bottom))',
      }}
      className="relative flex h-full w-full flex-col items-center justify-center overflow-y-auto overflow-x-hidden bg-transparent px-5 sm:px-6 text-center select-none"
    >
      <ThankYouDecorations />

      <div className="relative z-10 mx-auto my-auto flex max-w-xl flex-col items-center">
        <ThankYouHeart reducedMotion={reducedMotion} />

        <motion.h1
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55, ease: 'easeOut' }}
          className="font-calligraphy text-[clamp(2.2rem,9.5vw,3.75rem)] font-normal tracking-normal text-cream-50 leading-tight"
        >
          {thankyou.heading}
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, scaleX: 0.4 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.8, delay: 0.75, ease: 'easeOut' }}
          className="my-4 sm:my-5 h-px w-16 sm:w-20 bg-gradient-to-r from-transparent via-champagne/60 to-transparent"
        />

        <motion.p
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: 0.95, ease: 'easeOut' }}
          className="max-w-md sm:max-w-lg font-sans text-[clamp(0.875rem,3.6vw,1.0625rem)] font-light text-rose-100/90 leading-[1.75] sm:leading-[1.8]"
        >
          {thankyou.message}
        </motion.p>

        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.5, ease: 'easeOut' }}
          className="mt-7 sm:mt-9 flex flex-col items-center space-y-1.5"
        >
          <p className="font-playfair italic text-lg sm:text-xl font-medium text-champagne-light">
            {thankyou.closingLine}
          </p>
          <p className="font-sans text-xs sm:text-sm tracking-wide text-rose-200/75">
            {thankyou.subClosingLine}
          </p>
        </motion.div>
      </div>
    </motion.section>
  );
}
