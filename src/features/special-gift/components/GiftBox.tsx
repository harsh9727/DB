'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import type { GiftStage } from '../constants/giftContent';
import { GiftLid } from './GiftLid';
import { GiftRibbon } from './GiftRibbon';
import { GiftBow } from './GiftBow';
import { GiftEmergingObject } from './GiftEmergingObject';
import { GiftLoader } from './GiftLoader';

interface GiftBoxProps {
  stage: GiftStage;
  onTapGift: () => void;
  reducedMotion?: boolean;
}

const GiftBoxCanvas = dynamic(
  () => import('./GiftBoxCanvas').then((mod) => mod.GiftBoxCanvas),
  {
    ssr: false,
    loading: () => <GiftLoader />,
  }
);

const BOX_WALL_CLASS =
  'absolute inset-0 bg-gradient-to-b from-[#f3c4cf] via-[#ebb0bf] to-[#df9aad] border border-[#f8d9e1]/60 shadow-[inset_0_0_22px_rgba(255,255,255,0.35)]';

/**
 * Interactive 3D Luxury Blush-Pink Gift Box.
 * Uses a photorealistic Three.js studio linen & satin 3D model (`GiftBoxCanvas`),
 * with automatic fallback to the CSS 3D assembly if WebGL is unavailable.
 */
export function GiftBox({ stage, onTapGift, reducedMotion = false }: GiftBoxProps) {
  const [useCssFallback, setUseCssFallback] = useState(false);

  if (!useCssFallback) {
    return (
      <GiftBoxCanvas
        stage={stage}
        onTapGift={onTapGift}
        reducedMotion={reducedMotion}
        onWebGLError={() => setUseCssFallback(true)}
      />
    );
  }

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
          transition={{ duration: 0.6 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative"
        >
          <div
            style={{
              width: 'var(--box-w)',
              height: 'var(--box-h)',
              transform: 'rotateX(-19deg) rotateY(-25deg)',
              transformStyle: 'preserve-3d',
            }}
            className="relative"
          >
            {isOpening && (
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
            )}

            <div
              style={{ transform: 'rotateY(180deg) translateZ(calc(var(--box-d) / 2))' }}
              className={BOX_WALL_CLASS}
            />

            <GiftEmergingObject stage={stage} reducedMotion={reducedMotion} />

            <div
              style={{ transform: 'translateZ(calc(var(--box-d) / 2))' }}
              className={BOX_WALL_CLASS}
            />

            <div
              style={{
                width: 'var(--box-d)',
                left: '50%',
                marginLeft: 'calc(-0.5 * var(--box-d))',
                transform: 'rotateY(-90deg) translateZ(calc(var(--box-w) / 2))',
              }}
              className={BOX_WALL_CLASS}
            />

            <div
              style={{
                width: 'var(--box-d)',
                left: '50%',
                marginLeft: 'calc(-0.5 * var(--box-d))',
                transform: 'rotateY(90deg) translateZ(calc(var(--box-w) / 2))',
              }}
              className={BOX_WALL_CLASS}
            />

            <div
              style={{
                width: 'var(--box-w)',
                height: 'var(--box-d)',
                top: 'var(--box-h)',
                transform: 'translateY(calc(-0.5 * var(--box-d))) rotateX(-90deg)',
              }}
              className="pointer-events-none absolute bg-[#df9aad] border border-[#f8d9e1]/50 shadow-xl"
            />

            <GiftLid stage={stage}>
              <GiftBow stage={stage} />
            </GiftLid>

            <GiftRibbon stage={stage} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
