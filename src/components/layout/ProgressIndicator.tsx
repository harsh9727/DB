'use client';

import React from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Heart, Lock } from 'lucide-react';
import type { StepDefinition } from '@/types/birthday.types';

interface ProgressIndicatorProps {
  steps: StepDefinition[];
  currentIndex: number;
  highestUnlockedIndex: number;
  onBack?: () => void;
  canGoBack: boolean;
  unlockedSteps?: number[];
  completedSteps?: number[];
  onSelectStep?: (index: number) => void;
  onLockedAttempt?: (index: number) => void;
  lockedFeedback?: string | null;
  lockedAttemptId?: number;
}

export const ProgressIndicator = React.memo(function ProgressIndicator({
  steps,
  currentIndex,
  highestUnlockedIndex,
  onBack,
  canGoBack,
  unlockedSteps,
  completedSteps,
  onSelectStep,
  onLockedAttempt,
  lockedFeedback,
  lockedAttemptId = 0,
}: ProgressIndicatorProps) {
  return (
    <div
      style={{ paddingTop: 'max(0.65rem, env(safe-area-inset-top))' }}
      className="fixed top-0 left-0 right-0 z-30 flex flex-col items-center pointer-events-none"
    >
      <div className="flex w-full items-center justify-between gap-1 sm:gap-3 px-2 sm:px-6">
        {/* Back button */}
        <div className="w-[56px] sm:w-24 flex items-center justify-start flex-shrink-0">
          {canGoBack && onBack && (
            <m.button
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onBack}
              data-no-audio-unlock="true"
              className="pointer-events-auto inline-flex min-h-[30px] sm:min-h-[32px] items-center gap-0.5 sm:gap-1 rounded-full px-2 sm:px-3 py-1 text-[10.5px] sm:text-[11px] font-medium text-rose-200/90 glass-romantic hover:text-white hover:border-rose-400/40 transition-colors whitespace-nowrap cursor-pointer"
              aria-label="Previous step"
            >
              <ChevronLeft className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
              <span>Back</span>
            </m.button>
          )}
        </div>

        {/* Center step indicator */}
        <m.div
          key={lockedAttemptId}
          initial={lockedAttemptId > 0 ? { x: 0 } : false}
          animate={
            lockedAttemptId > 0 ? { x: [0, -4, 4, -3, 3, 0] } : { x: 0 }
          }
          transition={{ duration: 0.35, ease: 'easeInOut' }}
          className="pointer-events-auto flex items-center gap-1 sm:gap-2 rounded-full px-2 sm:px-4 py-1.5 glass-romantic min-w-0 max-w-full"
        >
          <Heart className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-rose-400 animate-pulse flex-shrink-0" fill="currentColor" />
          <div className="flex items-center gap-[3px] sm:gap-1.5">
            {steps.map((step, idx) => {
              const isActive = idx === currentIndex;
              const isUnlocked = unlockedSteps
                ? unlockedSteps.includes(idx)
                : idx <= highestUnlockedIndex;
              const isCompleted = completedSteps
                ? completedSteps.includes(idx)
                : idx < highestUnlockedIndex;

              if (isUnlocked) {
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      if (onSelectStep && idx !== currentIndex) {
                        onSelectStep(idx);
                      }
                    }}
                    data-no-audio-unlock="true"
                    data-step-id={step.id}
                    data-step-state={
                      isActive ? 'active' : isCompleted ? 'completed' : 'unlocked'
                    }
                    className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 shadow-sm p-0 border-0 flex-shrink-0 cursor-pointer hover:scale-125 ${
                      isActive
                        ? 'w-3 sm:w-6 bg-[#f43f5e]'
                        : isCompleted
                        ? 'w-1.5 sm:w-2 bg-[#fb7185]'
                        : 'w-1.5 sm:w-2 bg-rose-200/60 hover:bg-rose-300/90'
                    }`}
                    title={`${idx + 1}. ${step.title} (${
                      isActive
                        ? 'Current step'
                        : isCompleted
                        ? 'Completed — Click to revisit'
                        : 'Unlocked — Click to open'
                    })`}
                    aria-label={`${step.title} (${idx + 1} of ${steps.length})`}
                    aria-current={isActive ? 'step' : undefined}
                  />
                );
              }

              return (
                <span
                  key={step.id}
                  onClick={() => onLockedAttempt?.(idx)}
                  data-no-audio-unlock="true"
                  data-step-id={step.id}
                  data-step-state="locked"
                  title={`${idx + 1}. ${step.title} — Complete the previous steps first.`}
                  className="inline-flex items-center justify-center flex-shrink-0 cursor-not-allowed opacity-55 hover:opacity-75 transition-opacity"
                >
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    tabIndex={-1}
                    aria-label={`${step.title} (${idx + 1} of ${steps.length}, Locked)`}
                    className="pointer-events-none flex h-2 w-2 sm:h-2.5 sm:w-2.5 items-center justify-center rounded-full bg-white/15 border border-white/25 p-0 text-white/80"
                  >
                    <Lock className="h-1.5 w-1.5 sm:h-2 sm:w-2" strokeWidth={2.5} />
                  </button>
                </span>
              );
            })}
          </div>
          <span className="ml-0.5 sm:ml-1 text-[9.5px] sm:text-[11px] font-medium tracking-wider text-rose-200/80 uppercase whitespace-nowrap flex-shrink-0">
            {currentIndex + 1} / {steps.length}
          </span>
        </m.div>

        {/* Right spacer matching left slot width for symmetry & top-right sound toggle clearance */}
        <div className="w-[56px] sm:w-24 flex justify-end flex-shrink-0" />
      </div>

      {/* Subtle Non-Intrusive Locked Step Feedback Banner */}
      <AnimatePresence>
        {lockedFeedback && (
          <m.div
            key={`locked-toast-${lockedAttemptId}`}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="pointer-events-none mt-2 inline-flex max-w-[92vw] items-center gap-1.5 rounded-full border border-rose-300/35 bg-burgundy-950/90 px-3.5 py-1 text-center text-[11px] sm:text-xs font-medium text-rose-100 shadow-xl backdrop-blur-md"
          >
            <Lock className="h-3 w-3 flex-shrink-0 text-rose-300" />
            <span>{lockedFeedback}</span>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
});
