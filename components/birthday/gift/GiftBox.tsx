'use client';

import React from 'react';
import { motion } from 'framer-motion';
import type { GiftStage } from '@/lib/gift-content';
import { GiftLid } from './GiftLid';
import { GiftRibbon } from './GiftRibbon';
import { GiftBow } from './GiftBow';
import { GiftEmergingObject } from './GiftEmergingObject';

interface GiftBoxProps {
  stage: GiftStage;
  onTapGift: () => void;
  reducedMotion?: boolean;
}

const BOX_WALL_CLASS =
  'absolute inset-0 bg-gradient-to-b from-[#ffd6e0] via-[#ffb3c6] to-[#f48fb1] border border-champagne/65 shadow-[inset_0_0_22px_rgba(255,255,255,0.45)]';

/**
 * Interactive 3D CSS Perspective Blush-Pink Luxury Gift Box.
 * Composed of independent 3D Gift Base, Glowing Golden Interior, Hinged 3D Lid,
 * Satin Ribbons, and Sculpted Bow.
 */
export function GiftBox({ stage, onTapGift, reducedMotion = false }: GiftBoxProps) {
  const isInteractive = stage === 'intro';
  const isOpening = stage !== 'intro' && stage !== 'ribbon-untying';
  const isGiftActive =
    stage === 'gift-emerging' ||
    stage === 'gift-pausing' ||
    stage === 'gift-rotating' ||
    stage === 'gift-settling' ||
    stage === 'revealed';

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isInteractive) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onTapGift();
    }
  };

  return (
    <div
      style={{ perspective: '1200px' }}
      className="relative flex items-center justify-center [--box-w:164px] [--box-h:124px] [--box-d:164px] sm:[--box-w:204px] sm:[--box-h:152px] sm:[--box-d:204px] lg:[--box-w:232px] lg:[--box-h:172px] lg:[--box-d:232px]"
    >
      {/* Warm Floor Shadow & Ambient Rose-Gold Reflection */}
      <motion.div
        animate={
          isOpening
            ? { scale: 1.28, opacity: 0.75 }
            : stage === 'ribbon-untying'
            ? { scale: 1.08, opacity: 0.65 }
            : { scale: [1, 1.05, 1], opacity: [0.55, 0.7, 0.55] }
        }
        transition={
          isOpening || stage === 'ribbon-untying'
            ? { duration: 0.8 }
            : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
        }
        className="pointer-events-none absolute -bottom-10 sm:-bottom-12 h-14 w-56 sm:w-72 rounded-full bg-[radial-gradient(ellipse_at_center,_rgba(27,3,7,0.75)_0%,_rgba(244,63,94,0.22)_50%,_transparent_75%)] blur-lg"
      />

      {/* Interactive 3D Gift Assembly */}
      <div
        role={isInteractive ? 'button' : undefined}
        tabIndex={isInteractive ? 0 : undefined}
        aria-label={isInteractive ? 'Tap the gift to unwrap your surprise' : 'Birthday gift box'}
        onClick={isInteractive ? onTapGift : undefined}
        onKeyDown={handleKeyDown}
        className={`relative outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold rounded-2xl ${
          isInteractive ? 'cursor-pointer' : 'cursor-default'
        }`}
      >
        {/* Outer Motion Container for subtle shake / hover / idle float / headroom shift */}
        <motion.div
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 26, scale: 0.9 }}
          animate={
            isGiftActive
              ? {
                  opacity: 1,
                  y: reducedMotion ? 16 : 36,
                  rotateZ: 0,
                  scale: 1,
                }
              : stage === 'lid-opening'
              ? reducedMotion
                ? { opacity: 1, y: 0, scale: 1 }
                : {
                    opacity: 1,
                    y: [0, -6, 0],
                    rotateZ: [0, -2.5, 2.5, -1.5, 1.5, 0],
                    scale: [1, 1.03, 1],
                  }
              : stage === 'ribbon-untying'
              ? { opacity: 1, y: 0, rotateZ: [0, -1, 1, 0], scale: 1.02 }
              : reducedMotion
              ? { opacity: 1, y: 0, scale: 1 }
              : {
                  opacity: 1,
                  y: [0, -7, 0],
                  scale: 1,
                }
          }
          whileHover={isInteractive ? { scale: 1.04, y: -4 } : undefined}
          whileTap={isInteractive ? { scale: 0.97 } : undefined}
          transition={
            isGiftActive
              ? { duration: 1.4, ease: [0.22, 1, 0.36, 1] }
              : stage === 'lid-opening'
              ? { duration: 0.55, ease: 'easeInOut' }
              : stage === 'ribbon-untying'
              ? { duration: 0.45, ease: 'easeInOut' }
              : isInteractive
              ? {
                  opacity: { duration: 0.7 },
                  scale: { duration: 0.7 },
                  y: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
                }
              : { duration: 0.5 }
          }
          style={{ transformStyle: 'preserve-3d' }}
          className="relative"
        >
          {/* Fixed 3D Isometric Camera Viewing Angle */}
          <div
            style={{
              width: 'var(--box-w)',
              height: 'var(--box-h)',
              transform: 'rotateX(-19deg) rotateY(-25deg)',
              transformStyle: 'preserve-3d',
            }}
            className="relative"
          >
            {/* --- 1. Gift Base (3D Cube Walls + Glowing Golden Interior) --- */}
            {/* Interior Glowing Golden Floor & Radiant Core (revealed when lid lifts) */}
            <div
              style={{
                width: 'calc(var(--box-w) - 8px)',
                height: 'calc(var(--box-d) - 8px)',
                top: '4px',
                left: '4px',
                transform: 'translateY(calc(-0.5 * (var(--box-d) - 8px) + 18px)) rotateX(90deg)',
              }}
              className="pointer-events-none absolute bg-[radial-gradient(circle_at_center,_#fffbeb_0%,_#fde047_35%,_#f59e0b_70%,_#b45309_100%)] shadow-[0_0_45px_rgba(253,224,71,0.9)]"
            />

            {/* Interior Warm Golden Light Rim visible at the open top mouth */}
            {isOpening && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.15 }}
                style={{
                  width: 'var(--box-w)',
                  height: 'var(--box-d)',
                  top: '0px',
                  left: '0px',
                  transform: 'translateY(calc(-0.5 * var(--box-d) + 2px)) rotateX(90deg)',
                }}
                className="pointer-events-none absolute bg-[radial-gradient(circle_at_center,_rgba(254,240,138,0.92)_0%,_rgba(251,191,36,0.55)_48%,_rgba(244,63,94,0.16)_80%,_transparent_100%)]"
              />
            )}

            {/* Back Face */}
            <div
              style={{ transform: 'rotateY(180deg) translateZ(calc(var(--box-d) / 2))' }}
              className={BOX_WALL_CLASS}
            />

            {/* --- Emerging 3D Surprise Gift inside box cavity (occluded by front walls while inside) --- */}
            <GiftEmergingObject stage={stage} reducedMotion={reducedMotion} />

            {/* Front Face */}
            <div
              style={{ transform: 'translateZ(calc(var(--box-d) / 2))' }}
              className={BOX_WALL_CLASS}
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-rose-500/15 via-white/30 to-transparent" />
              <div className="pointer-events-none absolute inset-2 border border-champagne/40 rounded-[2px]" />
            </div>

            {/* Left Face */}
            <div
              style={{
                width: 'var(--box-d)',
                left: '50%',
                marginLeft: 'calc(-0.5 * var(--box-d))',
                transform: 'rotateY(-90deg) translateZ(calc(var(--box-w) / 2))',
              }}
              className={BOX_WALL_CLASS}
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/20 to-rose-900/15" />
            </div>

            {/* Right Face */}
            <div
              style={{
                width: 'var(--box-d)',
                left: '50%',
                marginLeft: 'calc(-0.5 * var(--box-d))',
                transform: 'rotateY(90deg) translateZ(calc(var(--box-w) / 2))',
              }}
              className={BOX_WALL_CLASS}
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/5 to-rose-950/20" />
            </div>

            {/* Bottom Face */}
            <div
              style={{
                width: 'var(--box-w)',
                height: 'var(--box-d)',
                top: 'var(--box-h)',
                transform: 'translateY(calc(-0.5 * var(--box-d))) rotateX(-90deg)',
              }}
              className="pointer-events-none absolute bg-[#e58aa3] border border-champagne/50 shadow-xl"
            />

            {/* --- 2. Independent 3D Lid + Mounted Bow --- */}
            <GiftLid stage={stage}>
              <GiftBow stage={stage} />
            </GiftLid>

            {/* --- 3. Independent 3D Satin Ribbons --- */}
            <GiftRibbon stage={stage} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
