'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useSiteContent } from '@/hooks/useSiteContent';
import { SoundToggleButton } from '@/components/ui/SoundToggleButton';
import { RomanticButton } from '@/components/ui/RomanticButton';
import type { FireworksStage } from '../constants/fireworksConfig';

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
        <SoundToggleButton
          variant="inline"
          isMuted={isMuted}
          onToggle={onToggleMute}
          ariaLabel={isMuted ? 'Unmute firework sound effects' : 'Mute firework sound effects'}
        />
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

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.55 }}
                className="pointer-events-auto"
              >
                <RomanticButton
                  onClick={onContinue}
                  size="md"
                  className="max-w-[92vw] shadow-[0_10px_28px_rgba(244,63,94,0.45)]"
                >
                  <span>{fireworks.continueButtonLabel}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </RomanticButton>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
