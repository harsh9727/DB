'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, Check, ArrowRight } from 'lucide-react';
import type { QuizQuestion } from '@/lib/quiz-content';
import { useSiteContent } from '../SiteContentContext';
import { quizAudio } from '@/lib/quizAudio';

interface QuizQuestionScreenProps {
  question: QuizQuestion;
  questionIndex: number;
  totalQuestions: number;
  onQuestionCompleted: (isFirstTryMatch: boolean) => void;
  reducedMotion?: boolean;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

/**
 * Interactive single-question view with 4 multiple-choice cards, animated progress bar,
 * celebratory correct feedback, playful shake on wrong picks, and retry locking.
 */
export function QuizQuestionScreen({
  question,
  questionIndex,
  totalQuestions,
  onQuestionCompleted,
  reducedMotion = false,
}: QuizQuestionScreenProps) {
  const { quiz } = useSiteContent();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'selected' | 'correct' | 'incorrect'>('idle');
  const [shakingIndex, setShakingIndex] = useState<number | null>(null);
  const [hadMistake, setHadMistake] = useState<boolean>(false);
  const [isInteractionLocked, setIsInteractionLocked] = useState<boolean>(false);

  const timerRef = useRef<number | null>(null);

  // Reset per-question state cleanly when advancing
  useEffect(() => {
    setSelectedIndex(null);
    setWrongAttempts([]);
    setFeedback('idle');
    setShakingIndex(null);
    setHadMistake(false);
    setIsInteractionLocked(false);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [question.id]);

  const progressPercentage =
    ((questionIndex + (feedback === 'correct' || feedback === 'selected' ? 1 : 0)) /
      totalQuestions) *
    100;

  const handleSelectOption = (optionIndex: number) => {
    // Allow changing choice in revealAnswersAtEnd mode, or prevent clicks while locked in retry mode
    if (isInteractionLocked || feedback === 'correct') return;

    setSelectedIndex(optionIndex);

    // Free-choice mode: select answer cleanly and let user click Next to advance
    if (quiz.revealAnswersAtEnd) {
      if (feedback !== 'selected') {
        quizAudio.playSuccess().catch(() => {});
      }
      setFeedback('selected');
      return;
    }

    setIsInteractionLocked(true);

    if (optionIndex === question.correctIndex) {
      // Correct Answer Flow: stay highlighted until user clicks Next
      setFeedback('correct');
      quizAudio.playSuccess().catch(() => {});
    } else {
      // Incorrect Answer Flow (do not reveal correct answer, do not increase score)
      setFeedback('incorrect');
      setHadMistake(true);
      setShakingIndex(optionIndex);
      setWrongAttempts((prev) =>
        prev.includes(optionIndex) ? prev : [...prev, optionIndex]
      );
      quizAudio.playIncorrect();

      timerRef.current = window.setTimeout(() => {
        if (!quiz.allowUnlimitedRetries) {
          onQuestionCompleted(false);
          return;
        }
        setShakingIndex(null);
        setSelectedIndex(null);
        setFeedback('idle');
        setIsInteractionLocked(false);
      }, reducedMotion ? 450 : quiz.retryResetDelayMs);
    }
  };

  const handleNextQuestion = () => {
    if (selectedIndex === null) return;
    if (quiz.revealAnswersAtEnd) {
      onQuestionCompleted(selectedIndex === question.correctIndex);
    } else if (feedback === 'correct') {
      onQuestionCompleted(!hadMistake);
    }
  };

  const isLastQuestion = questionIndex + 1 >= totalQuestions;
  const canAdvance =
    (feedback === 'selected' || feedback === 'correct') && selectedIndex !== null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="glass-romantic-card relative z-20 mx-auto w-full max-w-2xl rounded-3xl px-4 sm:px-8 py-4 sm:py-7 shadow-2xl border border-rose-300/35"
    >
      {/* Ambient blush & subtle gold highlights */}
      <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-rose-400/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-champagne-gold/15 blur-2xl" />

      {/* Question Progress Header & Animated Bar */}
      <div className="relative z-10 mb-4 sm:mb-5">
        <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-rose-100/90 mb-2">
          <span className="inline-flex items-center gap-1.5 text-champagne-light">
            <Heart className="h-3.5 w-3.5 text-rose-400 fill-current animate-pulse" />
            <span>
              Question {questionIndex + 1} of {totalQuestions}
            </span>
          </span>
          <span className="text-[11px] sm:text-xs text-rose-200/80 font-light">
            {Math.round(progressPercentage)}% Complete
          </span>
        </div>

        {/* Animated Progress Bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-burgundy-velvet/80 border border-rose-300/20">
          <motion.div
            initial={false}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="h-full rounded-full bg-gradient-to-r from-rose-500 via-blush-400 to-champagne-gold shadow-[0_0_12px_rgba(244,63,94,0.65)]"
          />
        </div>
      </div>

      {/* Animated Question Content Transition */}
      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 22 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -22 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="relative z-10"
        >
          {/* Question Title */}
          <h2 className="mb-3.5 sm:mb-5 text-center font-playfair italic text-[clamp(1.1rem,4.5vw,1.625rem)] font-semibold text-cream-50 leading-snug text-glow">
            {question.question}
          </h2>

          {/* 4 Answer Option Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
            {question.options.map((optionText, idx) => {
              const isHighlighted =
                (feedback === 'correct' || feedback === 'selected') &&
                selectedIndex === idx;
              const isShaking = shakingIndex === idx;
              const wasWrongAttempt = wrongAttempts.includes(idx);

              return (
                <motion.button
                  key={`${question.id}-opt-${idx}`}
                  type="button"
                  disabled={isInteractionLocked}
                  onClick={() => handleSelectOption(idx)}
                  whileHover={
                    isInteractionLocked
                      ? undefined
                      : { scale: 1.02, y: -2 }
                  }
                  whileTap={
                    isInteractionLocked ? undefined : { scale: 0.98 }
                  }
                  animate={
                    isShaking && !reducedMotion
                      ? { x: [0, -9, 9, -6, 6, -3, 3, 0] }
                      : { x: 0 }
                  }
                  transition={
                    isShaking
                      ? { duration: 0.45, ease: 'easeInOut' }
                      : { duration: 0.2 }
                  }
                  className={`group relative flex min-h-[48px] items-center gap-2.5 sm:gap-3 rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3.5 text-left transition-all duration-200 border ${
                    isHighlighted
                      ? 'border-champagne-gold bg-gradient-to-r from-rose-500/40 via-blush-400/30 to-champagne/25 shadow-[0_0_24px_rgba(244,63,94,0.45),0_0_16px_rgba(212,175,55,0.3)] text-white'
                      : isShaking || wasWrongAttempt
                      ? 'border-rose-400/45 bg-burgundy-950/75 text-rose-200/75'
                      : 'border-rose-300/25 bg-burgundy-950/55 hover:border-blush-300/60 hover:bg-rose-500/15 text-cream-100 shadow-md'
                  } ${isInteractionLocked ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  {/* Option Letter / Heart State Pill */}
                  <span
                    className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                      isHighlighted
                        ? 'bg-gradient-to-tr from-rose-500 to-champagne-gold text-white shadow-md'
                        : 'bg-rose-400/20 text-blush-200 border border-rose-300/30 group-hover:bg-rose-500/35 group-hover:text-white'
                    }`}
                  >
                    {isHighlighted ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      OPTION_LABELS[idx]
                    )}
                  </span>

                  {/* Option Copy */}
                  <span className="flex-1 text-xs sm:text-sm font-normal leading-snug">
                    {optionText}
                  </span>

                  {/* Selected / Correct Heart Pop Effect */}
                  {isHighlighted && (
                    <motion.span
                      initial={{ scale: 0, rotate: -15 }}
                      animate={{ scale: [0, 1.3, 1], rotate: 0 }}
                      transition={{ duration: 0.4 }}
                      className="flex-shrink-0 text-rose-300"
                    >
                      <Heart className="h-4 w-4 fill-current drop-shadow" />
                    </motion.span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Live Feedback & Next Question Button */}
      <div className="relative z-10 mt-5 flex min-h-[46px] flex-col sm:flex-row items-center justify-center gap-3">
        <AnimatePresence mode="wait">
          {canAdvance && (
            <motion.div
              key="feedback-confirmed"
              initial={{ opacity: 0, scale: 0.94, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              className="flex flex-wrap items-center justify-center gap-3"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-champagne/45 bg-gradient-to-r from-rose-500/35 to-champagne/25 px-4 py-1.5 text-xs sm:text-sm font-semibold text-cream-50 shadow-[0_0_20px_rgba(244,63,94,0.35)]">
                <Heart className="h-3.5 w-3.5 text-rose-300 fill-current animate-heart-pulse" />
                <span>
                  {feedback === 'selected'
                    ? quiz.selectionSavedFeedback
                    : quiz.correctFeedback}
                </span>
                <Sparkles className="h-3.5 w-3.5 text-champagne-gold" />
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleNextQuestion}
                className="btn-romantic group relative inline-flex min-h-[44px] items-center gap-2 overflow-hidden rounded-full px-6 sm:px-7 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg cursor-pointer"
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  <span>{isLastQuestion ? 'See Results ❤️' : 'Next Question'}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
                <div className="pointer-events-none absolute inset-0 -translate-x-full rounded-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
              </motion.button>
            </motion.div>
          )}

          {feedback === 'incorrect' && (
            <motion.div
              key="feedback-incorrect"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="inline-flex items-center gap-2 rounded-full border border-rose-400/35 bg-burgundy-deep/85 px-5 py-1.5 text-xs sm:text-sm font-medium text-blush-200 shadow-md"
            >
              <span>{quiz.incorrectFeedback}</span>
              {quiz.allowUnlimitedRetries && (
                <span className="text-[11px] text-rose-200/70">• Try another one</span>
              )}
            </motion.div>
          )}

          {feedback === 'idle' && (
            <motion.p
              key="feedback-idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.8 }}
              exit={{ opacity: 0 }}
              className="text-[11px] sm:text-xs font-light text-rose-200/75"
            >
              Pick the answer straight from your heart ✨
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
