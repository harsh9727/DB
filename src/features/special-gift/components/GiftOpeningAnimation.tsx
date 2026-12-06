'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import type { GiftStage } from '../constants/giftContent';

interface GiftOpeningAnimationProps {
  stage: GiftStage;
}

const FLOATING_SPARKS = [
  { id: 1, x: -72, y: -155, delay: 0.08, size: 'h-3 w-3', isHeart: false },
  { id: 2, x: 64, y: -170, delay: 0.14, size: 'h-4 w-4', isHeart: true },
  { id: 3, x: -34, y: -190, delay: 0.2, size: 'h-3.5 w-3.5', isHeart: true },
  { id: 4, x: 38, y: -145, delay: 0.12, size: 'h-2.5 w-2.5', isHeart: false },
  { id: 5, x: -96, y: -120, delay: 0.26, size: 'h-3.5 w-3.5', isHeart: false },
  { id: 6, x: 92, y: -128, delay: 0.22, size: 'h-3 w-3', isHeart: true },
  { id: 7, x: 0, y: -210, delay: 0.16, size: 'h-4 w-4', isHeart: false },
  { id: 8, x: -55, y: -125, delay: 0.3, size: 'h-3 w-3', isHeart: true },
  { id: 9, x: 54, y: -195, delay: 0.28, size: 'h-3 w-3', isHeart: false },
];

/**
 * Renders the golden light beam, glowing radial bloom, rising golden motes,
 * and floating hearts that emerge directly from inside the open 3D gift box.
 */
export function GiftOpeningAnimation({ stage }: GiftOpeningAnimationProps) {
  if (stage === 'intro' || stage === 'ribbon-untying') {
    return null;
  }

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
      {/* Conical Golden Light Beam emerging upward from the open box */}
      <motion.div
        initial={{ opacity: 0, scaleY: 0.2, scaleX: 0.4 }}
        animate={{ opacity: [0, 0.95, 0.78], scaleY: [0.2, 1.15, 1.05], scaleX: [0.4, 1.1, 1] }}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
        style={{
          transformOrigin: 'bottom center',
          clipPath: 'polygon(30% 100%, 70% 100%, 100% 0%, 0% 0%)',
        }}
        className="absolute bottom-1/2 mb-4 h-56 sm:h-72 w-64 sm:w-80 bg-gradient-to-t from-amber-200/80 via-champagne/45 to-transparent blur-md"
      />

      {/* Warm Central Golden Glow Halo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: [0, 1, 0.85], scale: [0.4, 1.4, 1.25] }}
        transition={{ duration: 1.1, ease: 'easeOut' }}
        className="absolute h-52 w-52 sm:h-64 sm:w-64 rounded-full bg-[radial-gradient(circle,_rgba(254,240,138,0.65)_0%,_rgba(251,191,36,0.3)_40%,_rgba(244,63,94,0.18)_70%,_transparent_100%)] blur-2xl"
      />

      {/* Rising Golden Sparkles & Floating Hearts */}
      {FLOATING_SPARKS.map((spark) => (
        <motion.div
          key={spark.id}
          initial={{ opacity: 0, x: 0, y: 10, scale: 0.3 }}
          animate={{
            opacity: [0, 1, 0.9, 0],
            x: spark.x,
            y: spark.y,
            scale: [0.3, 1.15, 0.95, 0.6],
            rotate: spark.isHeart ? [0, -12, 10] : [0, 90, 180],
          }}
          transition={{
            duration: 1.65,
            delay: spark.delay,
            ease: 'easeOut',
          }}
          className="absolute"
        >
          {spark.isHeart ? (
            <Heart
              className={`${spark.size} text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.85)]`}
              fill="currentColor"
            />
          ) : (
            <Sparkles className={`${spark.size} text-amber-200 drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]`} />
          )}
        </motion.div>
      ))}
    </div>
  );
}
