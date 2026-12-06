'use client';

import React from 'react';
import { motion } from 'framer-motion';
import type { GiftStage } from '../constants/giftContent';

interface GiftBowProps {
  stage: GiftStage;
}

/**
 * Multi-layered sculpted 3D satin ribbon bow mounted atop the gift lid.
 * Gently trembles, loosens, lifts upward, and floats away independently during ribbon untying.
 */
export function GiftBow({ stage }: GiftBowProps) {
  const isIntro = stage === 'intro';
  const isUntying = stage === 'ribbon-untying';

  if (stage !== 'intro' && stage !== 'ribbon-untying') {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 1, y: 0, scale: 1, rotateZ: 0 }}
      animate={
        isUntying
          ? {
              y: [0, -10, -95],
              x: [0, 6, 48],
              rotateZ: [0, -8, 32],
              rotateX: [0, 18, 45],
              scale: [1, 1.08, 0.55],
              opacity: [1, 1, 0],
            }
          : {
              y: [0, -1.5, 0],
              scale: [1, 1.02, 1],
            }
      }
      transition={
        isUntying
          ? { duration: 0.95, ease: [0.22, 1, 0.36, 1] }
          : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
      }
      style={{ transformStyle: 'preserve-3d' }}
      className="pointer-events-none relative flex items-center justify-center w-24 h-16 sm:w-28 sm:h-20"
    >
      {/* Soft shadow cast onto lid top */}
      <div className="absolute -bottom-1 h-4 w-20 rounded-full bg-burgundy-950/35 blur-md" />

      {/* Left Satin Loop (angled in 3D) */}
      <div
        style={{
          transform: 'rotateY(-26deg) rotateZ(-22deg) translateX(-16px) translateZ(6px)',
        }}
        className="absolute h-8 w-12 sm:h-9 sm:w-14 rounded-full bg-gradient-to-tr from-[#be123c] via-[#f43f5e] to-[#fda4af] border border-champagne/60 shadow-[inset_0_2px_6px_rgba(255,255,255,0.45),0_6px_12px_rgba(0,0,0,0.28)]"
      >
        <div className="absolute inset-1.5 rounded-full bg-gradient-to-b from-burgundy-950/35 to-transparent" />
      </div>

      {/* Right Satin Loop (angled in 3D) */}
      <div
        style={{
          transform: 'rotateY(26deg) rotateZ(22deg) translateX(16px) translateZ(6px)',
        }}
        className="absolute h-8 w-12 sm:h-9 sm:w-14 rounded-full bg-gradient-to-tl from-[#be123c] via-[#f43f5e] to-[#fda4af] border border-champagne/60 shadow-[inset_0_2px_6px_rgba(255,255,255,0.45),0_6px_12px_rgba(0,0,0,0.28)]"
      >
        <div className="absolute inset-1.5 rounded-full bg-gradient-to-b from-burgundy-950/35 to-transparent" />
      </div>

      {/* Upper Inner Back Loops for volumetric fullness */}
      <div
        style={{
          transform: 'rotateX(28deg) rotateZ(-38deg) translateX(-10px) translateY(-6px) translateZ(-2px)',
        }}
        className="absolute h-6 w-9 sm:h-7 sm:w-10 rounded-full bg-gradient-to-r from-[#9f1239] via-[#e11d48] to-[#fb7185] border border-champagne/50 shadow-md"
      />
      <div
        style={{
          transform: 'rotateX(28deg) rotateZ(38deg) translateX(10px) translateY(-6px) translateZ(-2px)',
        }}
        className="absolute h-6 w-9 sm:h-7 sm:w-10 rounded-full bg-gradient-to-l from-[#9f1239] via-[#e11d48] to-[#fb7185] border border-champagne/50 shadow-md"
      />

      {/* Flowing Satin Ribbon Tails */}
      <div
        style={{
          transform: 'rotateZ(-24deg) translateX(-14px) translateY(14px) translateZ(4px)',
        }}
        className="absolute h-8 w-3.5 sm:h-10 sm:w-4 rounded-b-md bg-gradient-to-b from-[#e11d48] via-[#fb7185] to-[#be123c] border-x border-champagne/55 shadow-sm"
      />
      <div
        style={{
          transform: 'rotateZ(24deg) translateX(14px) translateY(14px) translateZ(4px)',
        }}
        className="absolute h-8 w-3.5 sm:h-10 sm:w-4 rounded-b-md bg-gradient-to-b from-[#e11d48] via-[#fb7185] to-[#be123c] border-x border-champagne/55 shadow-sm"
      />

      {/* Center Velvet & Gold Satin Knot */}
      <div
        style={{ transform: 'translateZ(12px)' }}
        className="relative z-10 h-6 w-6 sm:h-7 sm:w-7 rounded-lg bg-gradient-to-br from-[#fda4af] via-[#e11d48] to-[#9f1239] border border-champagne/80 shadow-[0_4px_10px_rgba(0,0,0,0.35),inset_0_1px_4px_rgba(255,255,255,0.6)]"
      >
        {isIntro && (
          <div className="absolute inset-0 rounded-lg bg-gradient-to-tr from-transparent via-white/30 to-transparent animate-pulse" />
        )}
      </div>
    </motion.div>
  );
}
