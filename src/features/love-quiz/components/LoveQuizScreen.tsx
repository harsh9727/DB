'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { useSiteContent } from '@/hooks/useSiteContent';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { SoundToggleButton } from '@/components/ui/SoundToggleButton';
import { quizAudio } from '../utils/quizAudio';
import { QuizIntroScreen } from './QuizIntroScreen';
import { QuizQuestionScreen } from './QuizQuestionScreen';
import { QuizResultScreen } from './QuizResultScreen';

type QuizPhase = 'intro' | 'playing' | 'result';

interface LoveQuizScreenProps {
  onNext: () => void;
}

const DECOR_HEARTS = [
  { id: 1, pos: 'top-[18%] left-[10%]', delay: 0, isHeart: true },
  { id: 2, pos: 'top-[22%] right-[12%]', delay: 0.6, isHeart: false },
  { id: 3, pos: 'bottom-[18%] left-[14%]', delay: 1.1, isHeart: false },
  { id: 4, pos: 'bottom-[20%] right-[11%]', delay: 0.3, isHeart: true },
];

/**
 * STEP 08: How Well Do You Know Us? 💕
 * Full-screen interactive romantic quiz orchestrating Intro -> 10 Questions -> Final Result,
 * unlocking STEP 09 (My Birthday Wishes ❤️) upon completion.
 */
export function LoveQuizScreen({ onNext }: LoveQuizScreenProps) {
  const [phase, setPhase] = useState<QuizPhase>('intro');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(() => quizAudio.getMuted());
  const reducedMotion = useReducedMotion();

  const { quiz } = useSiteContent();
  const questions = quiz.questions;

  const handleToggleMute = useCallback(() => {
    const next = quizAudio.toggleMute();
    setIsMuted(next);
  }, []);

  const handleStartQuiz = useCallback(() => {
    setCurrentIndex(0);
    setScore(0);
    setAnsweredCount(0);
    setPhase('playing');
  }, []);

  const handleQuestionCompleted = useCallback(
    (isFirstTryMatch: boolean) => {
      if (isFirstTryMatch) {
        setScore((prev) => prev + 1);
      }
      setAnsweredCount((prev) => prev + 1);

      if (currentIndex + 1 < questions.length) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        setPhase('result');
      }
    },
    [currentIndex, questions.length]
  );

  return (
    <div
      style={{
        paddingTop: 'max(3.6rem, calc(env(safe-area-inset-top) + 3.1rem))',
        paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
      }}
      className="relative flex h-full w-full items-center justify-center overflow-y-auto overflow-x-hidden bg-transparent px-3.5 sm:px-6 select-none"
    >
      {/* Blush Pink, Soft Rose & Cream Ambient Lighting Layer */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[min(90vw,460px)] w-[min(90vw,460px)] sm:h-[600px] sm:w-[600px] rounded-full bg-[radial-gradient(circle_at_center,_rgba(255,228,230,0.20)_0%,_rgba(251,113,133,0.16)_38%,_transparent_72%)] blur-2xl" />

        {DECOR_HEARTS.map((item) => (
          <motion.div
            key={item.id}
            animate={
              reducedMotion
                ? undefined
                : {
                    y: [0, -10, 0],
                    opacity: [0.35, 0.85, 0.35],
                    scale: [0.9, 1.1, 0.9],
                  }
            }
            transition={{
              duration: 3.5,
              delay: item.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className={`hidden sm:block absolute ${item.pos}`}
          >
            {item.isHeart ? (
              <Heart className="h-3.5 w-3.5 text-blush-300/70" fill="currentColor" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-champagne-gold/75" />
            )}
          </motion.div>
        ))}
      </div>

      {/* Sound Mute/Unmute Toggle in Top-Right Safe Slot */}
      <SoundToggleButton
        isMuted={isMuted}
        onToggle={handleToggleMute}
        ariaLabel={isMuted ? 'Unmute quiz sound effects' : 'Mute quiz sound effects'}
      />

      {/* Active Quiz Screen Stage */}
      <div className="relative z-20 my-auto flex w-full items-center justify-center">
        <AnimatePresence mode="wait">
          {phase === 'intro' && (
            <QuizIntroScreen
              key="quiz-intro"
              onStart={handleStartQuiz}
              reducedMotion={reducedMotion}
            />
          )}

          {phase === 'playing' && questions[currentIndex] && (
            <QuizQuestionScreen
              key="quiz-playing"
              question={questions[currentIndex]}
              questionIndex={currentIndex}
              totalQuestions={questions.length}
              onQuestionCompleted={handleQuestionCompleted}
              reducedMotion={reducedMotion}
            />
          )}

          {phase === 'result' && (
            <QuizResultScreen
              key="quiz-result"
              score={score}
              totalAnswered={answeredCount}
              totalQuestions={questions.length}
              onContinue={onNext}
              reducedMotion={reducedMotion}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
