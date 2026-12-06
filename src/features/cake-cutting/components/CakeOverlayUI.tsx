'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Wind, Sparkles, Heart, ArrowRight } from 'lucide-react';
import { CakeStage } from './CakeCanvas';
import { useSiteContent } from '@/hooks/useSiteContent';

interface CakeOverlayUIProps {
  stage: CakeStage;
  onLightCandles: () => void;
  onBlowCandles: () => void;
  onPickUpKnife: () => void;
  onCutCake?: () => void;
  onNextStep?: () => void;
  hasNextStep?: boolean;
}

export function CakeOverlayUI({
  stage,
  onLightCandles,
  onBlowCandles,
  onPickUpKnife,
  onCutCake,
  onNextStep,
}: CakeOverlayUIProps) {
  const { cake } = useSiteContent();
  return (
    <div
      style={{
        paddingTop: 'max(3.6rem, calc(env(safe-area-inset-top) + 3.1rem))',
        paddingBottom: 'max(1.25rem, calc(env(safe-area-inset-bottom) + 1rem))',
      }}
      className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between px-3.5 sm:px-8"
    >
      {/* Top Floating Instruction Badge */}
      <div className="flex justify-center pt-1 sm:pt-2">
        <AnimatePresence mode="wait">
          {stage === 'UNLIT' && (
            <motion.div
              key="unlit-msg"
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-romantic inline-flex max-w-[92vw] items-center justify-center gap-2 rounded-full px-3.5 sm:px-5 py-1.5 sm:py-2 text-center text-[11px] sm:text-sm font-medium text-rose-100 shadow-lg"
            >
              <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0 text-rose-400 animate-heart-pulse" fill="currentColor" />
              <span>{cake.unlitMessage}</span>
            </motion.div>
          )}

          {stage === 'LIT' && (
            <motion.div
              key="lit-msg"
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-romantic inline-flex max-w-[92vw] items-center justify-center gap-2 rounded-full px-3.5 sm:px-5 py-1.5 sm:py-2 text-center text-[11px] sm:text-sm font-medium text-champagne shadow-lg border border-champagne/30"
            >
              <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0 text-champagne-gold animate-sparkle" />
              <span>{cake.litMessage}</span>
            </motion.div>
          )}

          {(stage === 'BLOWN' || stage === 'KNIFE_READY' || stage === 'CUTTING') && (
            <motion.div
              key="cut-msg"
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-romantic inline-flex max-w-[92vw] items-center justify-center gap-2 rounded-full px-3.5 sm:px-5 py-1.5 sm:py-2 text-center text-[11px] sm:text-sm font-medium text-rose-100 shadow-lg"
            >
              <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0 text-rose-400" fill="currentColor" />
              <span>{cake.cutMessage}</span>
            </motion.div>
          )}

          {stage === 'CELEBRATION' && (
            <motion.div
              key="celebration-badge"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-romantic inline-flex max-w-[92vw] items-center justify-center gap-2 rounded-full px-4 sm:px-6 py-2 sm:py-2.5 text-center text-[11px] sm:text-sm font-semibold text-champagne-light shadow-xl border border-rose-400/40"
            >
              <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0 text-champagne-gold animate-spin-slow" />
              <span>{cake.celebrationBadge}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Interactive Controls Panel */}
      <div className="flex flex-col items-center pb-2 sm:pb-6 md:pb-8">
        <AnimatePresence mode="wait">
          {/* Interaction 1: Light the Sparkler */}
          {stage === 'UNLIT' && (
            <motion.button
              key="btn-light"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onClick={onLightCandles}
              className="pointer-events-auto btn-romantic group relative flex min-h-[46px] max-w-[92vw] items-center justify-center gap-2 overflow-hidden rounded-full px-6 sm:px-10 py-2.5 sm:py-3.5 text-sm sm:text-lg font-semibold text-white shadow-2xl cursor-pointer"
            >
              <Sparkles className="h-4.5 w-4.5 sm:h-5 sm:w-5 flex-shrink-0 text-champagne-gold animate-sparkle" />
              <span className="whitespace-nowrap">{cake.lightButtonLabel}</span>
            </motion.button>
          )}

          {/* Interaction 2: Blow/Extinguish the Sparkler */}
          {stage === 'LIT' && (
            <motion.button
              key="btn-blow"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onClick={onBlowCandles}
              className="pointer-events-auto btn-romantic group relative flex min-h-[46px] max-w-[92vw] items-center justify-center gap-2 overflow-hidden rounded-full px-5 sm:px-10 py-2.5 sm:py-3.5 text-xs sm:text-lg font-semibold text-white shadow-2xl cursor-pointer text-center"
            >
              <Wind className="h-4.5 w-4.5 sm:h-5 sm:w-5 flex-shrink-0 text-rose-200" />
              <span>{cake.blowButtonLabel}</span>
            </motion.button>
          )}

          {/* Interaction 3: Pick up knife */}
          {stage === 'BLOWN' && (
            <motion.div
              key="btn-knife-pickup"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="flex flex-col items-center gap-1.5 text-center"
            >
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={onPickUpKnife}
                className="pointer-events-auto btn-romantic group relative flex min-h-[46px] max-w-[92vw] items-center justify-center gap-2 overflow-hidden rounded-full px-6 sm:px-10 py-2.5 sm:py-3.5 text-sm sm:text-lg font-semibold text-white shadow-2xl cursor-pointer"
              >
                <span>{cake.pickKnifeLabel}</span>
              </motion.button>
              <p className="text-[11px] sm:text-xs text-rose-200/80 font-light">
                Tap to hold the knife and prepare the cut
              </p>
            </motion.div>
          )}

          {/* Interaction 4: Drag knife down to cut */}
          {(stage === 'KNIFE_READY' || stage === 'CUTTING') && (
            <motion.div
              key="btn-knife-cutting"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="flex flex-col items-center gap-1.5 text-center"
            >
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={onCutCake}
                className="pointer-events-auto btn-romantic group relative flex min-h-[46px] max-w-[92vw] items-center justify-center gap-2 overflow-hidden rounded-full px-6 sm:px-10 py-2.5 sm:py-3.5 text-xs sm:text-lg font-semibold text-white shadow-2xl cursor-pointer"
              >
                <span>{cake.cutButtonLabel}</span>
                <div className="pointer-events-none absolute inset-0 -translate-x-full rounded-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
              </motion.button>
              <p className="text-[11px] sm:text-xs text-rose-200/80 font-light animate-pulse">
                Tap the button or drag down to cut
              </p>
            </motion.div>
          )}

          {/* Interaction 5: Celebration & Continue */}
          {stage === 'CELEBRATION' && (
            <motion.div
              key="btn-celebrate"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="flex flex-col items-center"
            >
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={onNextStep}
                className="pointer-events-auto btn-romantic group relative inline-flex min-h-[46px] max-w-[92vw] items-center justify-center gap-2 overflow-hidden rounded-full px-6 sm:px-10 py-2.5 sm:py-3.5 text-sm sm:text-lg font-semibold text-white shadow-2xl cursor-pointer"
              >
                <span className="relative z-10 flex items-center gap-2 whitespace-nowrap">
                  {cake.nextButtonLabel}
                  <ArrowRight className="h-4.5 w-4.5 flex-shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
                <div className="pointer-events-none absolute inset-0 -translate-x-full rounded-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
