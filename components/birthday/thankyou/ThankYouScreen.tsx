'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useSiteContent } from '../SiteContentContext';
import { ThankYouDecorations } from './ThankYouDecorations';
import { ThankYouHeart } from './ThankYouHeart';

/**
 * FINAL SCREEN – A SIMPLE THANK YOU ❤️
 * Peaceful, minimal, elegant closing screen in soft blush pink, warm cream,
 * light peach, white, and subtle rose-gold accents.
 * No header, no footer, no unnecessary navigation.
 */
export function ThankYouScreen() {
  const { thankyou } = useSiteContent();
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      aria-label="Thank You"
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#fff5f6] via-[#fdf4ec] to-[#fde5dd] px-6 py-10 text-center select-none"
    >
      {/* Subtle Light Glow, Tiny Floating Hearts & Minimal Sparkles */}
      <ThankYouDecorations />

      {/* Centered Content with Generous Whitespace */}
      <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center">
        {/* 1. Small Animated Heart */}
        <ThankYouHeart reducedMotion={reducedMotion} />

        {/* 2. Thank You Heading */}
        <motion.h1
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55, ease: 'easeOut' }}
          className="font-calligraphy text-4xl sm:text-5xl md:text-6xl font-normal tracking-normal text-[#9e4e5c] leading-tight"
        >
          {thankyou.heading}
        </motion.h1>

        {/* Subtle Rose-Gold Hairline Accent */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0.4 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.8, delay: 0.75, ease: 'easeOut' }}
          className="my-4 sm:my-5 h-px w-16 sm:w-20 bg-gradient-to-r from-transparent via-[#cfa096]/65 to-transparent"
        />

        {/* 3. Emotional Thank-You Paragraph */}
        <motion.p
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: 0.95, ease: 'easeOut' }}
          className="max-w-md sm:max-w-lg font-sans text-sm sm:text-base md:text-[17px] font-normal text-[#5e4648] leading-[1.75] sm:leading-[1.8]"
        >
          {thankyou.message}
        </motion.p>

        {/* 4 & 5. Final Closing Message */}
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.5, ease: 'easeOut' }}
          className="mt-7 sm:mt-9 flex flex-col items-center space-y-1.5"
        >
          <p className="font-playfair italic text-lg sm:text-xl font-medium text-[#a35664]">
            {thankyou.closingLine}
          </p>
          <p className="font-sans text-xs sm:text-sm tracking-wide text-[#8c6b6d]">
            {thankyou.subClosingLine}
          </p>
        </motion.div>
      </div>
    </motion.section>
  );
}
