'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, ArrowRight } from 'lucide-react';
import { useSiteContent } from '../SiteContentContext';

interface QuizIntroScreenProps {
  onStart: () => void;
  reducedMotion?: boolean;
}

/**
 * Romantic introduction screen for STEP 08: How Well Do You Know Us? 💕
 */
export function QuizIntroScreen({ onStart, reducedMotion = false }: QuizIntroScreenProps) {
  const { quiz } = useSiteContent();
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -16 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="glass-romantic-card relative z-20 mx-auto w-full max-w-xl rounded-3xl px-5 sm:px-10 py-6 sm:py-10 text-center shadow-2xl border border-rose-300/35"
    >
      {/* Ambient blush & gold corner glows */}
      <div className="pointer-events-none absolute -top-12 -left-12 h-36 w-36 rounded-full bg-rose-400/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 -right-12 h-36 w-36 rounded-full bg-champagne-gold/15 blur-2xl" />

      {/* Top Decorative Badge */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
        className="mx-auto mb-3.5 sm:mb-4 inline-flex max-w-full items-center gap-1.5 sm:gap-2 rounded-full border border-champagne/35 bg-burgundy-deep/75 px-3.5 sm:px-4 py-1.5 text-[11px] sm:text-sm font-medium text-champagne shadow-inner"
      >
        <Sparkles className="h-3.5 w-3.5 flex-shrink-0 text-champagne-gold animate-spin-slow" />
        <span className="truncate">{quiz.introBadge}</span>
        <Heart className="h-3.5 w-3.5 flex-shrink-0 text-rose-400 fill-current" />
      </motion.div>

      {/* Animated Heart-Themed Visual */}
      <div className="relative mx-auto mb-4 sm:mb-5 flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center">
        <motion.div
          animate={
            reducedMotion
              ? undefined
              : {
                  scale: [1, 1.24, 1],
                  opacity: [0.35, 0.72, 0.35],
                }
          }
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 rounded-full bg-gradient-to-tr from-rose-500/35 via-blush-300/25 to-champagne-gold/25 blur-lg"
        />

        {/* Floating mini orbiting sparkles/hearts */}
        <motion.div
          animate={reducedMotion ? undefined : { y: [0, -6, 0], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-1 -left-2 text-champagne-gold"
        >
          <Sparkles className="h-4 w-4" />
        </motion.div>
        <motion.div
          animate={reducedMotion ? undefined : { y: [0, -5, 0], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2.5, delay: 0.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-1 -right-2 text-rose-300"
        >
          <Heart className="h-4 w-4 fill-current" />
        </motion.div>

        <div className="relative flex h-18 w-18 h-[72px] w-[72px] items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-600 via-rose-500 to-pink-400 text-white shadow-xl shadow-rose-500/40 ring-1 ring-white/35">
          <Heart
            className="h-9 w-9 text-white animate-heart-pulse drop-shadow-md"
            fill="currentColor"
          />
          <Heart
            className="absolute -top-2 -right-2 h-5 w-5 text-blush-200 drop-shadow"
            fill="currentColor"
          />
        </div>
      </div>

      {/* Quiz Heading */}
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22, duration: 0.6 }}
        className="mb-2.5 font-playfair italic text-[clamp(1.4rem,6vw,2.25rem)] font-semibold tracking-normal text-cream-50 leading-tight text-glow"
      >
        {quiz.title}
      </motion.h1>

      {/* Ornamental Divider */}
      <div className="my-3.5 flex items-center justify-center gap-3">
        <div className="h-px w-14 sm:w-20 bg-gradient-to-r from-transparent via-rose-400/55 to-rose-400" />
        <Heart className="h-4 w-4 text-rose-400 fill-current" />
        <div className="h-px w-14 sm:w-20 bg-gradient-to-l from-transparent via-rose-400/55 to-rose-400" />
      </div>

      {/* Description */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="mx-auto mb-5 sm:mb-6 max-w-md text-xs sm:text-base font-light text-rose-100/90 leading-relaxed font-sans"
      >
        {quiz.introDescription}
      </motion.p>

      {/* Primary Button */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
        onClick={onStart}
        className="btn-romantic group relative inline-flex min-h-[46px] max-w-full items-center justify-center gap-2 overflow-hidden rounded-full px-6 sm:px-10 py-3 sm:py-3.5 text-sm sm:text-base font-semibold text-white shadow-xl cursor-pointer"
      >
        <span className="relative z-10 flex items-center gap-2">
          <span>{quiz.startButtonLabel}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
        <div className="pointer-events-none absolute inset-0 -translate-x-full rounded-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
      </motion.button>
    </motion.div>
  );
}
