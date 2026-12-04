'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { GiftStage } from '@/lib/gift-content';
import { useSiteContent } from '../SiteContentContext';
import { GiftBox } from './GiftBox';
import { GiftOpeningAnimation } from './GiftOpeningAnimation';

interface GiftIntroProps {
  stage: GiftStage;
  onTapGift: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  reducedMotion?: boolean;
}

const AMBIENT_ACCENTS = [
  { id: 1, className: 'top-[18%] left-[14%]', delay: 0, isHeart: true },
  { id: 2, className: 'top-[24%] right-[16%]', delay: 0.7, isHeart: false },
  { id: 3, className: 'bottom-[26%] left-[18%]', delay: 1.3, isHeart: false },
  { id: 4, className: 'bottom-[22%] right-[14%]', delay: 0.4, isHeart: true },
  { id: 5, className: 'top-[46%] left-[8%]', delay: 1.1, isHeart: false },
  { id: 6, className: 'top-[44%] right-[9%]', delay: 1.6, isHeart: true },
];

/**
 * Romantic Gift Introduction & Interactive 3D Unwrapping Stage (Step 07).
 * Shows the intro copy, centered interactive 3D gift box, opening golden light burst,
 * and tap prompt without unnecessary extra buttons.
 */
export function GiftIntro({
  stage,
  onTapGift,
  isMuted,
  onToggleMute,
  reducedMotion = false,
}: GiftIntroProps) {
  const { gift } = useSiteContent();
  const isIntro = stage === 'intro';
  const isUnwrapping = stage !== 'intro' && stage !== 'revealed';
  const isGiftRisingOrRotating =
    stage === 'gift-emerging' ||
    stage === 'gift-pausing' ||
    stage === 'gift-rotating' ||
    stage === 'gift-settling';

  const getStatusMessage = (): string => {
    switch (stage) {
      case 'ribbon-untying':
        return 'Untying the ribbon with love... ✨';
      case 'lid-opening':
        return 'Opening your special surprise... ❤️';
      case 'gift-emerging':
        return "Look what's rising from inside... ✨";
      case 'gift-pausing':
      case 'gift-rotating':
        return 'Turning gently to show every detail... 💗';
      case 'gift-settling':
        return 'Ready for you... ❤️';
      default:
        return '';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.5 }}
      style={{
        paddingTop: 'max(3.6rem, calc(env(safe-area-inset-top) + 3.1rem))',
        paddingBottom: 'max(1rem, calc(env(safe-area-inset-bottom) + 0.75rem))',
      }}
      className="relative flex h-full w-full flex-col items-center justify-between px-3.5 sm:px-8 overflow-y-auto overflow-x-hidden select-none"
    >
      {/* Soft Blush Pink & Cream Romantic Aura harmonizing with Screen 1 background */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[min(90vw,420px)] w-[min(90vw,420px)] sm:h-[560px] sm:w-[560px] rounded-full bg-[radial-gradient(circle_at_center,_rgba(255,228,230,0.22)_0%,_rgba(251,113,133,0.16)_38%,_transparent_72%)] blur-2xl" />
        <div className="absolute top-[22%] left-1/2 -translate-x-1/2 h-48 w-72 sm:w-80 rounded-full bg-cream-100/10 blur-3xl" />

        {/* Subtle Floating Golden Sparkles & Small Hearts */}
        {AMBIENT_ACCENTS.map((item) => (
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
              duration: 3.4,
              delay: item.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className={`hidden sm:block absolute ${item.className}`}
          >
            {item.isHeart ? (
              <Heart className="h-3.5 w-3.5 text-rose-300/70" fill="currentColor" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-champagne-gold/75" />
            )}
          </motion.div>
        ))}
      </div>

      {/* Subtle Sound Mute/Unmute Toggle */}
      <div
        style={{ paddingTop: 'max(0.65rem, env(safe-area-inset-top))' }}
        className="fixed right-2.5 sm:right-6 top-0 z-40"
      >
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute gift sound effects' : 'Mute gift sound effects'}
          className="inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-xs font-medium text-rose-200/90 glass-romantic hover:text-white hover:border-rose-400/40 transition-all cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="h-3.5 w-3.5 text-rose-400" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-champagne-gold" />
          )}
          <span className="hidden sm:inline text-[11px]">{isMuted ? 'Muted' : 'Sound'}</span>
        </button>
      </div>

      {/* Top Heading & Subtitle (fades gently when gift rises above box to give full center stage) */}
      <motion.header
        initial={{ opacity: 0, y: -14 }}
        animate={
          isGiftRisingOrRotating
            ? { opacity: 0, y: -12 }
            : { opacity: 1, y: 0 }
        }
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="relative z-20 flex flex-col items-center text-center max-w-xl pointer-events-none flex-shrink-0 pt-1"
      >
        <h1 className="font-playfair italic text-[clamp(1.35rem,6vw,2.625rem)] font-semibold tracking-normal text-cream-50 leading-tight text-glow">
          {gift.introHeading}
        </h1>
        <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-base font-light text-rose-100/90 leading-relaxed max-w-md">
          {gift.introSubtitle}
        </p>
      </motion.header>

      {/* Center 3D Gift Box Stage + Golden Light Burst */}
      <div className="relative z-20 flex flex-1 items-center justify-center w-full my-1 sm:my-2">
        <div className="relative flex items-center justify-center">
          <GiftOpeningAnimation stage={stage} />
          <GiftBox
            stage={stage}
            onTapGift={onTapGift}
            reducedMotion={reducedMotion}
          />
        </div>
      </div>

      {/* Bottom Tap Instruction (no unnecessary buttons) */}
      <div className="relative z-20 flex flex-col items-center justify-center min-h-[44px] flex-shrink-0">
        {isIntro && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: [0.8, 1, 0.8], y: 0 }}
            transition={{
              opacity: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
              y: { duration: 0.5 },
            }}
            onClick={onTapGift}
            className="glass-romantic cursor-pointer inline-flex min-h-[44px] max-w-[92vw] items-center justify-center rounded-full px-4 sm:px-5 py-2 text-center text-xs sm:text-sm font-medium text-champagne-light border border-champagne/30 shadow-lg"
          >
            {gift.tapInstruction}
          </motion.button>
        )}

        {isUnwrapping && (
          <motion.p
            key={stage}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs sm:text-sm font-serif italic text-champagne tracking-wide"
          >
            {getStatusMessage()}
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}
