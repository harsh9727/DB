'use client';

import React, { useState } from 'react';
import { m } from 'framer-motion';
import Image from 'next/image';
import { Heart, Sparkles } from 'lucide-react';
import { MediaWatermark } from '@/components/security/MediaWatermark';
import { useSiteContent } from '@/hooks/useSiteContent';
import { resolveSafeMediaUrl } from '@/lib/media/mediaTypes';
import { GIFT_CONTENT, type GiftStage } from '../constants/giftContent';

interface GiftEmergingObjectProps {
  stage: GiftStage;
  reducedMotion?: boolean;
}

/**
 * Volumetric 3D Keepsake Gift Object rendered inside the box cavity.
 * Follows the exact 5-phase sequence after the lid opens:
 * - Phase 1 (`lid-opening`): tucked inside the glowing box interior
 * - Phase 2 (`gift-emerging`): rises smoothly bottom-to-top above the box (2.0s)
 * - Phase 3 (`gift-pausing`): subtle floating pause above the box (0.5s)
 * - Phase 4 (`gift-rotating`): smooth 360-degree 3D Y-axis rotation showing front, sides, and back (3.4s)
 * - Phase 5 (`gift-settling`): settles centered with warm golden glow before reveal (0.65s)
 */
export function GiftEmergingObject({ stage, reducedMotion = false }: GiftEmergingObjectProps) {
  const { gift } = useSiteContent();
  const [photoError, setPhotoError] = useState(false);
  const photoUrl = resolveSafeMediaUrl(gift.media.photoUrl, GIFT_CONTENT.media.photoUrl);

  const shouldRender =
    stage === 'lid-opening' ||
    stage === 'gift-emerging' ||
    stage === 'gift-pausing' ||
    stage === 'gift-rotating' ||
    stage === 'gift-settling';

  if (!shouldRender) {
    return null;
  }

  const isInside = stage === 'lid-opening';
  const isPausing = stage === 'gift-pausing';
  const isRotating = stage === 'gift-rotating';
  const isSettling = stage === 'gift-settling';
  const isAboveBox = !isInside;

  return (
    <div
      style={{
        transformStyle: 'preserve-3d',
        ['--gift-w' as string]: '136px',
        ['--gift-h' as string]: '108px',
        ['--gift-d' as string]: '20px',
      }}
      className="pointer-events-none absolute inset-0 flex items-center justify-center sm:[--gift-w:172px] sm:[--gift-h:136px] lg:[--gift-w:196px] lg:[--gift-h:154px]"
    >
      {/* Wrapper 1: Vertical Bottom-to-Top Emergence + Horizontal Camera Alignment (rotateY: 0 -> 25deg) */}
      <m.div
        style={{ transformStyle: 'preserve-3d' }}
        initial={{
          y: '34%',
          z: 0,
          scale: 0.66,
          opacity: 0,
          rotateY: 0,
        }}
        animate={
          isInside
            ? {
                y: '34%',
                z: 0,
                scale: 0.68,
                opacity: 0.15,
                rotateY: 0,
              }
            : isSettling
            ? {
                y: '-134%',
                z: 30,
                scale: 1.1,
                opacity: 1,
                rotateY: 25,
              }
            : {
                y: '-134%',
                z: 28,
                scale: 1.06,
                opacity: 1,
                rotateY: 25,
              }
        }
        transition={
          isSettling
            ? { duration: reducedMotion ? 0.25 : 0.65, ease: [0.16, 1, 0.3, 1] }
            : isAboveBox
            ? { duration: reducedMotion ? 0.35 : 2.0, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0.4 }
        }
        className="relative flex items-center justify-center"
      >
        {/* Wrapper 2: Vertical Camera Alignment (cancels camera rotateX(-19deg) smoothly) + Floating Pause */}
        <m.div
          style={{ transformStyle: 'preserve-3d' }}
          initial={{ rotateX: 0, y: 0 }}
          animate={{
            rotateX: isInside ? 0 : 19,
            y: isPausing && !reducedMotion ? [0, -5, 0] : isSettling ? -2 : 0,
          }}
          transition={
            isPausing
              ? {
                  rotateX: { duration: 0.2 },
                  y: { duration: 0.5, ease: 'easeInOut' },
                }
              : isSettling
              ? { duration: 0.65, ease: 'easeOut' }
              : { duration: reducedMotion ? 0.35 : 2.0, ease: [0.22, 1, 0.36, 1] }
          }
          className="relative flex items-center justify-center"
        >
          {/* Ambient Golden Halo behind the floating gift (intensifies during rotation & settling) */}
          <m.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={
              isSettling
                ? { opacity: 1, scale: 1.25 }
                : isRotating || isPausing
                ? { opacity: 0.78, scale: 1.05 }
                : isAboveBox
                ? { opacity: 0.5, scale: 0.9 }
                : { opacity: 0, scale: 0.6 }
            }
            transition={{ duration: 0.7, ease: 'easeOut' }}
            style={{ transform: 'translateZ(-24px)' }}
            className="pointer-events-none absolute -inset-7 rounded-full bg-[radial-gradient(circle,_rgba(254,240,138,0.65)_0%,_rgba(251,191,36,0.28)_45%,_transparent_75%)] blur-xl"
          />

          {/* Wrapper 3: Pure 360-Degree Vertical Y-Axis 3D Rotation */}
          <m.div
            style={{
              width: 'var(--gift-w)',
              height: 'var(--gift-h)',
              transformStyle: 'preserve-3d',
            }}
            initial={{ rotateY: 0 }}
            animate={
              isRotating
                ? { rotateY: reducedMotion ? 0 : 360 }
                : isSettling
                ? { rotateY: reducedMotion ? 0 : 360 }
                : { rotateY: 0 }
            }
            transition={
              isRotating
                ? {
                    duration: reducedMotion ? 0.2 : 3.4,
                    ease: [0.37, 0, 0.63, 1],
                  }
                : { duration: 0.4 }
            }
            className="relative"
          >
            {/* --- FRONT FACE (+Z) --- */}
            <div
              style={{
                transform: 'translateZ(calc(var(--gift-d) / 2))',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className="absolute inset-0 rounded-xl border-2 border-champagne-light bg-[#fdfcfb] p-1.5 sm:p-2 shadow-[0_12px_28px_rgba(0,0,0,0.45),0_0_20px_rgba(253,224,71,0.35)]"
            >
              <div
                data-protected-media="true"
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
                className="protected-media relative h-full w-full overflow-hidden rounded-lg bg-burgundy-950"
              >
                {!photoError && photoUrl ? (
                  <>
                    <Image
                      src={photoUrl}
                      alt={gift.media.photoAlt || GIFT_CONTENT.media.photoAlt}
                      fill
                      priority
                      draggable={false}
                      sizes="180px"
                      onError={() => setPhotoError(true)}
                      className="object-cover object-center"
                    />
                    <MediaWatermark variant="compact" />
                  </>
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-burgundy-900 to-rose-950">
                    <Heart className="h-8 w-8 text-rose-400" fill="currentColor" />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/15 to-amber-100/20" />
              </div>
              <Sparkles className="pointer-events-none absolute -top-2 -right-2 h-4 w-4 text-champagne-gold drop-shadow-md" />
            </div>

            {/* --- BACK FACE (-Z, Engraved Burgundy & Gold Seal shown during 180deg rotation) --- */}
            <div
              style={{
                transform: 'rotateY(180deg) translateZ(calc(var(--gift-d) / 2))',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className="absolute inset-0 rounded-xl border-2 border-champagne bg-gradient-to-br from-burgundy-rich via-burgundy-900 to-burgundy-velvet p-2 flex flex-col items-center justify-center text-center shadow-[inset_0_0_16px_rgba(212,175,55,0.35)]"
            >
              <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-champagne/45 px-2">
                <Heart className="h-6 w-6 sm:h-7 sm:w-7 text-rose-400 mb-1 drop-shadow-[0_0_8px_rgba(244,63,94,0.75)]" fill="currentColor" />
                <span className="font-playfair italic text-[10px] sm:text-xs font-semibold text-champagne-light tracking-wide">
                  For You With Love
                </span>
              </div>
            </div>

            {/* --- LEFT SIDE THICKNESS EDGE (-X) --- */}
            <div
              style={{
                width: 'var(--gift-d)',
                height: 'var(--gift-h)',
                left: '50%',
                marginLeft: 'calc(-0.5 * var(--gift-d))',
                transform: 'rotateY(-90deg) translateZ(calc(var(--gift-w) / 2))',
              }}
              className="absolute rounded-sm bg-gradient-to-b from-champagne-light via-champagne-gold to-champagne-dark border-y border-cream-50/60 shadow-inner"
            />

            {/* --- RIGHT SIDE THICKNESS EDGE (+X) --- */}
            <div
              style={{
                width: 'var(--gift-d)',
                height: 'var(--gift-h)',
                left: '50%',
                marginLeft: 'calc(-0.5 * var(--gift-d))',
                transform: 'rotateY(90deg) translateZ(calc(var(--gift-w) / 2))',
              }}
              className="absolute rounded-sm bg-gradient-to-b from-champagne-light via-champagne-gold to-champagne-dark border-y border-cream-50/60 shadow-inner"
            />

            {/* --- TOP THICKNESS EDGE (-Y) --- */}
            <div
              style={{
                width: 'var(--gift-w)',
                height: 'var(--gift-d)',
                top: '50%',
                marginTop: 'calc(-0.5 * var(--gift-d))',
                transform: 'rotateX(90deg) translateZ(calc(var(--gift-h) / 2))',
              }}
              className="absolute rounded-sm bg-gradient-to-r from-champagne-dark via-champagne-light to-champagne-dark border-x border-cream-50/60"
            />

            {/* --- BOTTOM THICKNESS EDGE (+Y) --- */}
            <div
              style={{
                width: 'var(--gift-w)',
                height: 'var(--gift-d)',
                top: '50%',
                marginTop: 'calc(-0.5 * var(--gift-d))',
                transform: 'rotateX(-90deg) translateZ(calc(var(--gift-h) / 2))',
              }}
              className="absolute rounded-sm bg-gradient-to-r from-champagne-dark via-champagne-gold to-champagne-dark border-x border-cream-50/40"
            />
          </m.div>
        </m.div>
      </m.div>
    </div>
  );
}
