'use client';

import React from 'react';
import { motion } from 'framer-motion';
import type { GiftStage } from '../constants/giftContent';

interface GiftLidProps {
  stage: GiftStage;
  children?: React.ReactNode;
}

const LID_WALL_CLASS =
  'absolute inset-0 bg-gradient-to-b from-[#ffe4ea] via-[#ffc2d1] to-[#ff9ebb] border border-champagne/65 shadow-[inset_0_1px_6px_rgba(255,255,255,0.65)]';

/**
 * Independent 3D luxury gift lid with overhanging brim, champagne-gold piping,
 * and realistic hinged 3D opening motion (lifts upward, then rotates backward on its rear hinge).
 */
export function GiftLid({ stage, children }: GiftLidProps) {
  const isOpening = stage !== 'intro' && stage !== 'ribbon-untying';

  return (
    <motion.div
      style={{
        width: 'calc(var(--box-w) + 14px)',
        height: '38px',
        left: '50%',
        top: '-16px',
        marginLeft: 'calc(-0.5 * (var(--box-w) + 14px))',
        transformStyle: 'preserve-3d',
        transformOrigin: '50% 100% calc(-0.5 * (var(--box-d) + 14px))',
      }}
      initial={{ y: 0, rotateX: 0, z: 0 }}
      animate={
        isOpening
          ? {
              y: [0, -24, -46],
              rotateX: [0, 18, 114],
              z: [0, -8, -22],
            }
          : { y: 0, rotateX: 0, z: 0 }
      }
      transition={
        isOpening
          ? {
              duration: 1.15,
              times: [0, 0.28, 1],
              ease: [0.22, 1, 0.36, 1],
            }
          : { duration: 0.4 }
      }
      className="pointer-events-none absolute z-20"
    >
      {/* Lid Top Face */}
      <div
        style={{
          width: 'calc(var(--box-w) + 14px)',
          height: 'calc(var(--box-d) + 14px)',
          top: '0px',
          left: '0px',
          transform: 'translateY(calc(-0.5 * (var(--box-d) + 14px))) rotateX(90deg)',
          transformStyle: 'preserve-3d',
        }}
        className="absolute bg-gradient-to-br from-[#fff1f4] via-[#ffd6e0] to-[#ffb3c6] border border-champagne/75 shadow-[inset_0_0_18px_rgba(255,255,255,0.7),0_2px_10px_rgba(0,0,0,0.18)]"
      >
        {/* Subtle satin highlight diagonal sheen */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/35 to-transparent" />
        {/* Delicate inner champagne gold frame */}
        <div className="pointer-events-none absolute inset-2.5 border border-champagne/45 rounded-[2px]" />

        {/* Mounted Bow on top center of the lid */}
        <div
          style={{ transform: 'rotateX(-90deg) translateY(-10px)' }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {children}
        </div>
      </div>

      {/* Lid Front Rim */}
      <div
        style={{
          transform: 'translateZ(calc(0.5 * (var(--box-d) + 14px)))',
        }}
        className={LID_WALL_CLASS}
      >
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-champagne/40 via-champagne-gold/80 to-champagne/40" />
      </div>

      {/* Lid Back Rim */}
      <div
        style={{
          transform: 'rotateY(180deg) translateZ(calc(0.5 * (var(--box-d) + 14px)))',
        }}
        className={LID_WALL_CLASS}
      />

      {/* Lid Left Rim */}
      <div
        style={{
          width: 'calc(var(--box-d) + 14px)',
          left: '50%',
          marginLeft: 'calc(-0.5 * (var(--box-d) + 14px))',
          transform: 'rotateY(-90deg) translateZ(calc(0.5 * (var(--box-w) + 14px)))',
        }}
        className={LID_WALL_CLASS}
      >
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-champagne/40 via-champagne-gold/80 to-champagne/40" />
      </div>

      {/* Lid Right Rim */}
      <div
        style={{
          width: 'calc(var(--box-d) + 14px)',
          left: '50%',
          marginLeft: 'calc(-0.5 * (var(--box-d) + 14px))',
          transform: 'rotateY(90deg) translateZ(calc(0.5 * (var(--box-w) + 14px)))',
        }}
        className={LID_WALL_CLASS}
      >
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-champagne/40 via-champagne-gold/80 to-champagne/40" />
      </div>
    </motion.div>
  );
}
