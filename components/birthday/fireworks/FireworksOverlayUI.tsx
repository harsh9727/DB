'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { FireworksStage } from '@/lib/fireworks-content';
import { useSiteContent } from '../SiteContentContext';

interface FireworksOverlayUIProps {
  stage: FireworksStage;
  showFinalMessage: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  onContinue: () => void;
}

const STAGE_WHISPERS: Record<FireworksStage, string> = {
  'sky-intro': 'Look up at the night sky... ✨',
  'fireworks-show': 'Making a wish on every firework... 🎆',
  'photo-reveal': 'Gathering golden sparkles for someone special... ❤️',
  'text-reveal': 'Writing your wish across the stars... ✨',
  'grand-finale': '',
};

/**
 * Overlay UI layer for STEP 08:
 * - Minimal Sound Mute/Unmute toggle in top-right spacer
 * - Subtle buildup whispers during Stages 1-4
 * - Final romantic two-line dedication & CTA unlocking Step 09 (A Letter From My Heart)
 */
export function FireworksOverlayUI({
  stage,
  showFinalMessage,
  isMuted,
  onToggleMute,
  onContinue,
}: FireworksOverlayUIProps) {
  const { fireworks } = useSiteContent();
  const whisper = STAGE_WHISPERS[stage];
  return (
    <div
      style={{
        paddingTop: 'max(0.65rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1rem, calc(env(safe-area-inset-bottom) + 0.5rem))',
      }}
      className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between px-3 sm:px-6 select-none"
    >
      {/* Top-Right Minimal Sound Toggle */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute firework sound effects' : 'Mute firework sound effects'}
          className="pointer-events-auto inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-xs font-medium text-rose-100/90 glass-romantic hover:text-white hover:border-champagne/40 transition-all cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="h-3.5 w-3.5 text-rose-400" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-champagne-gold" />
          )}
          <span className="hidden sm:inline text-[11px]">{isMuted ? 'Muted' : 'Sound'}</span>
        </button>
      </div>

      {/* Bottom Status Whisper (Stages 1-4) or Final Romantic Dedication + Step 09 Unlock Button */}
      <div className="flex flex-col items-center justify-end pb-1 sm:pb-4 min-h-[125px] sm:min-h-[145px]">
        <AnimatePresence mode="wait">
          {!showFinalMessage && whisper && (
            <motion.p
              key={`whisper-${stage}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 0.9, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.45 }}
              className="glass-romantic max-w-[92vw] rounded-full px-4 sm:px-5 py-1.5 text-center text-xs sm:text-sm font-serif italic text-champagne-light border border-champagne/25 shadow-lg"
            >
              {whisper}
            </motion.p>
          )}

          {showFinalMessage && (
            <motion.div
              key="fireworks-finale-message"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center text-center max-w-lg px-2"
            >
              <div className="mb-1 inline-flex items-center gap-1.5 text-champagne-light/90">
                <Sparkles className="h-3.5 w-3.5 text-champagne-gold animate-sparkle" />
                <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-medium text-champagne">
                  Midnight Dedication
                </span>
                <Sparkles className="h-3.5 w-3.5 text-champagne-gold animate-sparkle" />
              </div>

              <h2 className="font-playfair italic text-[clamp(1.1rem,4.8vw,1.625rem)] font-semibold text-cream-50 leading-snug text-glow">
                {fireworks.finalHeading}
              </h2>

              <p className="mt-1 mb-3 sm:mb-4 text-xs sm:text-sm font-light text-rose-100/90 leading-relaxed">
                {fireworks.finalSubtitle}
              </p>

              <motion.button
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.55 }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={onContinue}
                className="pointer-events-auto btn-romantic group relative inline-flex min-h-[46px] max-w-[92vw] items-center justify-center gap-2 overflow-hidden rounded-full px-6 sm:px-9 py-2.5 sm:py-3 text-xs sm:text-sm md:text-base font-semibold text-white shadow-[0_10px_28px_rgba(244,63,94,0.45)] cursor-pointer"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <span>{fireworks.continueButtonLabel}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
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
