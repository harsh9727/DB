'use client';

import React from 'react';
import { m } from 'framer-motion';
import { ChevronLeft, Heart } from 'lucide-react';
import type { StepDefinition } from '@/types/birthday.types';

interface ProgressIndicatorProps {
  steps: StepDefinition[];
  currentIndex: number;
  onBack?: () => void;
  canGoBack: boolean;
  unlockedSteps?: number[];
  onSelectStep?: (index: number) => void;
}

export const ProgressIndicator = React.memo(function ProgressIndicator({
  steps,
  currentIndex,
  onBack,
  canGoBack,
  unlockedSteps,
  onSelectStep,
}: ProgressIndicatorProps) {
  return (
    <div
      style={{ paddingTop: 'max(0.65rem, env(safe-area-inset-top))' }}
      className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between gap-1 sm:gap-3 px-2 sm:px-6 pointer-events-none"
    >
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
      <div className="pointer-events-auto flex items-center gap-1 sm:gap-2 rounded-full px-2 sm:px-4 py-1.5 glass-romantic min-w-0 max-w-full">
        <Heart className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-rose-400 animate-pulse flex-shrink-0" fill="currentColor" />
        <div className="flex items-center gap-[3px] sm:gap-1.5">
          {steps.map((step, idx) => {
            const isActive = idx === currentIndex;
            const isCompleted = idx < currentIndex;
            const isUnlocked = unlockedSteps ? unlockedSteps.includes(idx) : idx <= currentIndex;

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  if (isUnlocked && onSelectStep && idx !== currentIndex) {
                    onSelectStep(idx);
                  }
                }}
                disabled={!isUnlocked}
                data-no-audio-unlock="true"
                className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 shadow-sm p-0 border-0 flex-shrink-0 ${
                  isActive
                    ? 'w-3 sm:w-6 bg-[#f43f5e]'
                    : isCompleted
                    ? 'w-1.5 sm:w-2 bg-[#fb7185]'
                    : isUnlocked
                    ? 'w-1.5 sm:w-2 bg-rose-200/45 hover:bg-rose-300/80'
                    : 'w-1.5 sm:w-2 bg-white/20'
                } ${
                  isUnlocked ? 'cursor-pointer hover:scale-125' : 'cursor-default'
                }`}
                title={`${idx + 1}. ${step.title}${isUnlocked ? ' (Click to open)' : ' (Locked)'}`}
                aria-label={`${step.title} (${idx + 1} of ${steps.length})`}
              />
            );
          })}
        </div>
        <span className="ml-0.5 sm:ml-1 text-[9.5px] sm:text-[11px] font-medium tracking-wider text-rose-200/80 uppercase whitespace-nowrap flex-shrink-0">
          {currentIndex + 1} / {steps.length}
        </span>
      </div>

      {/* Right spacer matching left slot width for symmetry & top-right sound toggle clearance */}
      <div className="w-[56px] sm:w-24 flex justify-end flex-shrink-0" />
    </div>
  );
});
