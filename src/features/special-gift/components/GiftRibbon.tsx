'use client';

import React from 'react';
import { motion } from 'framer-motion';
import type { GiftStage } from '../constants/giftContent';

interface GiftRibbonProps {
  stage: GiftStage;
}

const RIBBON_SURFACE =
  'h-full w-full bg-gradient-to-b from-[#fb7185] via-[#e11d48] to-[#9f1239] border-x border-champagne/75 shadow-[0_2px_8px_rgba(0,0,0,0.28),inset_0_1px_2px_rgba(255,255,255,0.45)]';

const RIBBON_LID_TOP_SURFACE =
  'h-full w-full bg-gradient-to-r from-[#be123c] via-[#f43f5e] to-[#be123c] border border-champagne/75 shadow-[inset_0_1px_4px_rgba(255,255,255,0.4)]';

/**
 * Independent 3D vertical & horizontal satin ribbon bands wrapping all sides of the box & lid.
 * Static 3D face placement sits on outer wrappers so Framer Motion animations never overwrite 3D transforms.
 */
export function GiftRibbon({ stage }: GiftRibbonProps) {
  const isUntying = stage === 'ribbon-untying';

  if (stage !== 'intro' && stage !== 'ribbon-untying') {
    return null;
  }

  return (
    <motion.div
      style={{ transformStyle: 'preserve-3d' }}
      className="pointer-events-none absolute inset-0"
      initial={{ opacity: 1 }}
      animate={isUntying ? { opacity: [1, 1, 0] } : { opacity: 1 }}
      transition={{ duration: 1.0, ease: 'easeInOut' }}
    >
      {/* Front Vertical Strap */}
      <div
        style={{
          transform: 'translateX(-50%) translateZ(calc(var(--box-d) / 2 + 2px))',
          transformStyle: 'preserve-3d',
        }}
        className="absolute left-1/2 -top-4 bottom-0 w-7 sm:w-8"
      >
        <motion.div
          animate={
            isUntying
              ? { y: [0, 14, 90], z: 18, rotateX: [0, -18, -32], opacity: [1, 0.85, 0] }
              : { y: 0, z: 0, rotateX: 0, opacity: 1 }
          }
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className={RIBBON_SURFACE}
        />
      </div>

      {/* Back Vertical Strap */}
      <div
        style={{
          transform: 'translateX(-50%) rotateY(180deg) translateZ(calc(var(--box-d) / 2 + 2px))',
          transformStyle: 'preserve-3d',
        }}
        className="absolute left-1/2 -top-4 bottom-0 w-7 sm:w-8"
      >
        <motion.div
          animate={
            isUntying
              ? { y: [0, 14, 90], opacity: [1, 0.8, 0] }
              : { y: 0, opacity: 1 }
          }
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className={RIBBON_SURFACE}
        />
      </div>

      {/* Lid Top Front-to-Back Ribbon */}
      <div
        style={{
          top: '-18px',
          left: '50%',
          width: '30px',
          height: 'calc(var(--box-d) + 18px)',
          transform:
            'translateX(-50%) translateY(calc(-0.5 * (var(--box-d) + 18px))) rotateX(90deg)',
          transformStyle: 'preserve-3d',
        }}
        className="absolute"
      >
        <motion.div
          animate={
            isUntying
              ? { z: [0, 16, 44], scaleX: [1, 1.08, 0.82], opacity: [1, 0.8, 0] }
              : { z: 0, scaleX: 1, opacity: 1 }
          }
          transition={{ duration: 0.85, ease: 'easeOut' }}
          className={RIBBON_LID_TOP_SURFACE}
        />
      </div>

      {/* Left Side Strap */}
      <div
        style={{
          transform: 'translateX(-50%) rotateY(-90deg) translateZ(calc(var(--box-w) / 2 + 2px))',
          transformStyle: 'preserve-3d',
        }}
        className="absolute left-1/2 -top-4 bottom-0 w-7 sm:w-8"
      >
        <motion.div
          animate={
            isUntying
              ? { z: [0, 16, 56], y: [0, 18, 70], opacity: [1, 0.85, 0] }
              : { z: 0, y: 0, opacity: 1 }
          }
          transition={{ duration: 0.92, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
          className={RIBBON_SURFACE}
        />
      </div>

      {/* Right Side Strap */}
      <div
        style={{
          transform: 'translateX(-50%) rotateY(90deg) translateZ(calc(var(--box-w) / 2 + 2px))',
          transformStyle: 'preserve-3d',
        }}
        className="absolute left-1/2 -top-4 bottom-0 w-7 sm:w-8"
      >
        <motion.div
          animate={
            isUntying
              ? { z: [0, 16, 56], y: [0, 18, 70], opacity: [1, 0.85, 0] }
              : { z: 0, y: 0, opacity: 1 }
          }
          transition={{ duration: 0.92, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
          className={RIBBON_SURFACE}
        />
      </div>

      {/* Lid Top Left-to-Right Ribbon */}
      <div
        style={{
          top: '-18px',
          left: '50%',
          width: 'calc(var(--box-w) + 18px)',
          height: '30px',
          transform: 'translateX(-50%) translateY(-15px) rotateX(90deg)',
          transformStyle: 'preserve-3d',
        }}
        className="absolute"
      >
        <motion.div
          animate={
            isUntying
              ? { z: [0, 16, 44], scaleY: [1, 1.08, 0.82], opacity: [1, 0.8, 0] }
              : { z: 0, scaleY: 1, opacity: 1 }
          }
          transition={{ duration: 0.85, delay: 0.04, ease: 'easeOut' }}
          className={RIBBON_LID_TOP_SURFACE}
        />
      </div>
    </motion.div>
  );
}
