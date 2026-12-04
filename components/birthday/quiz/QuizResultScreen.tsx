'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, Sparkles, ArrowRight, Trophy } from 'lucide-react';
import { useSiteContent } from '../SiteContentContext';
import { quizAudio } from '@/lib/quizAudio';

interface QuizResultScreenProps {
  score: number;
  totalAnswered: number;
  totalQuestions: number;
  onContinue: () => void;
  reducedMotion?: boolean;
}

/**
 * Celebratory Final Result Screen for STEP 08.
 * Shows animated score count-up, score-based romantic message, confetti,
 * final keepsake message, and CTA unlocking Step 09 – My Birthday Wishes ❤️.
 */
export function QuizResultScreen({
  score,
  totalAnswered,
  totalQuestions,
  onContinue,
  reducedMotion = false,
}: QuizResultScreenProps) {
  const { quiz } = useSiteContent();
  const [displayScore, setDisplayScore] = useState<number>(reducedMotion ? score : 0);

  const matchedScoreEntry = quiz.scoreMessages.find(
    (entry) => score >= entry.minScore && score <= entry.maxScore
  );
  const scoreMessage =
    matchedScoreEntry?.message ??
    quiz.scoreMessages[quiz.scoreMessages.length - 1]?.message ??
    'You Know Us So Well! ❤️';
  const wrongCount = Math.max(0, totalAnswered - score);

  // Trigger confetti celebration & audio chime on mount
  useEffect(() => {
    quizAudio.playCelebration().catch(() => {});

    if (reducedMotion) return;

    const colors = ['#ffd6e0', '#fb7185', '#f43f5e', '#d4af37', '#fff8f0'];
    const end = Date.now() + 1400;

    confetti({
      particleCount: 65,
      spread: 78,
      origin: { y: 0.56 },
      colors,
    });

    let rafId = 0;
    const frame = () => {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 52,
        origin: { x: 0.1, y: 0.7 },
        colors,
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 52,
        origin: { x: 0.9, y: 0.7 },
        colors,
      });
      if (Date.now() < end) {
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  // Smooth score count-up animation
  useEffect(() => {
    if (reducedMotion || score === 0) {
      setDisplayScore(score);
      return;
    }

    let current = 0;
    const stepMs = Math.max(75, Math.floor(850 / score));
    const timer = window.setInterval(() => {
      current += 1;
      setDisplayScore(current);
      if (current >= score) {
        window.clearInterval(timer);
      }
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [score, reducedMotion]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="glass-romantic-card relative z-20 mx-auto w-full max-w-xl rounded-3xl px-5 sm:px-10 py-5 sm:py-8 text-center shadow-2xl border border-rose-300/35"
    >
      {/* Ambient blush & golden corner illumination */}
      <div className="pointer-events-none absolute -top-12 -left-12 h-36 w-36 rounded-full bg-rose-400/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 -right-12 h-36 w-36 rounded-full bg-champagne-gold/20 blur-2xl" />

      {/* Top Celebration Badge */}
      <div className="mx-auto mb-3.5 inline-flex items-center gap-1.5 rounded-full border border-champagne/40 bg-burgundy-deep/75 px-4 py-1 text-xs font-medium text-champagne shadow-inner">
        <Sparkles className="h-3.5 w-3.5 text-champagne-gold animate-spin-slow" />
        <span>Memory Quiz Complete</span>
        <Heart className="h-3.5 w-3.5 text-rose-400 fill-current" />
      </div>

      {/* Animated Circular Score Showcase */}
      <div className="relative mx-auto mb-4 flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center">
        <motion.div
          animate={
            reducedMotion
              ? undefined
              : { scale: [1, 1.15, 1], opacity: [0.4, 0.75, 0.4] }
          }
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 rounded-full bg-[radial-gradient(circle,_rgba(244,63,94,0.4)_0%,_rgba(212,175,55,0.25)_55%,_transparent_75%)] blur-md"
        />

        <div className="relative flex h-20 w-20 sm:h-24 sm:w-24 flex-col items-center justify-center rounded-full bg-gradient-to-tr from-rose-600 via-rose-500 to-blush-400 border-2 border-champagne-light/70 shadow-xl shadow-rose-500/35">
          <Trophy className="h-3.5 w-3.5 text-champagne-light mb-0.5" />
          <div className="font-playfair text-2xl sm:text-3xl font-bold text-white leading-none">
            {displayScore}
            <span className="text-sm sm:text-base font-normal text-blush-100">
              /{totalQuestions}
            </span>
          </div>
        </div>
      </div>

      {/* Dynamic Score-Based Heading */}
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="mb-3 font-playfair italic text-xl sm:text-3xl font-semibold text-cream-50 leading-snug text-glow"
      >
        {scoreMessage}
      </motion.h2>

      {/* Stats Summary Pills: Correct, Wrong & Total */}
      <div className="mx-auto mb-4 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
        <div className="rounded-full border border-champagne/45 bg-gradient-to-r from-rose-500/25 to-champagne/15 px-3.5 py-1 text-[11px] sm:text-xs text-cream-50 shadow-sm">
          Correct Answers:{' '}
          <span className="font-semibold text-white">{score} ❤️</span>
        </div>
        <div className="rounded-full border border-rose-300/30 bg-burgundy-950/75 px-3.5 py-1 text-[11px] sm:text-xs text-blush-200">
          Wrong Answers:{' '}
          <span className="font-semibold text-white">{wrongCount}</span>
        </div>
        <div className="rounded-full border border-rose-300/25 bg-burgundy-950/65 px-3.5 py-1 text-[11px] sm:text-xs text-rose-100">
          Total Questions:{' '}
          <span className="font-semibold text-cream-50">{totalAnswered}</span>
        </div>
      </div>

      {/* Ornamental Divider */}
      <div className="my-3 flex items-center justify-center gap-2.5">
        <div className="h-px w-12 sm:w-16 bg-gradient-to-r from-transparent to-rose-400/60" />
        <Heart className="h-3.5 w-3.5 text-rose-400 fill-current animate-heart-pulse" />
        <div className="h-px w-12 sm:w-16 bg-gradient-to-l from-transparent to-rose-400/60" />
      </div>

      {/* Final Romantic Message */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.55 }}
        className="mx-auto mb-6 max-w-md text-xs sm:text-sm md:text-[15px] font-light text-rose-100/95 leading-relaxed font-sans"
      >
        {quiz.finalMessage}
      </motion.p>

      {/* Continue to Step 09 CTA Button */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
        onClick={onContinue}
        className="btn-romantic group relative inline-flex min-h-[46px] max-w-full items-center justify-center gap-2 overflow-hidden rounded-full px-6 sm:px-9 py-3 sm:py-3.5 text-xs sm:text-sm md:text-base font-semibold text-white shadow-xl cursor-pointer"
      >
        <span className="relative z-10 flex items-center gap-2">
          <span>{quiz.continueButtonLabel}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
        <div className="pointer-events-none absolute inset-0 -translate-x-full rounded-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
      </motion.button>
    </motion.div>
  );
}
