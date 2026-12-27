'use client';

import React, { useState, useEffect } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Heart, Sparkles, Camera, Film } from 'lucide-react';
import { useSiteContent } from '@/hooks/useSiteContent';
import { ProtectedMediaFrame } from '@/components/security/ProtectedMediaFrame';
import { ReliableVideoPlayer } from '@/components/ui/ReliableVideoPlayer';
import { resolveSafeMediaUrl } from '@/lib/media/mediaTypes';
import { GIFT_CONTENT } from '../constants/giftContent';

/**
 * Combined Surprise Reveal Layout (Step 07):
 * - Personal local photograph (Next.js <Image> with graceful error fallback)
 * - Special romantic message
 * - Optional local video played via ReliableVideoPlayer (verified via lightweight HEAD request)
 */
export function GiftSurpriseReveal() {
  const { gift } = useSiteContent();
  const [photoError, setPhotoError] = useState(false);
  const [hasValidVideo, setHasValidVideo] = useState(false);
  const [activeTab, setActiveTab] = useState<'photo' | 'video'>('photo');

  const videoUrl = resolveSafeMediaUrl(gift.media.videoUrl, '');
  const photoUrl = resolveSafeMediaUrl(gift.media.photoUrl, GIFT_CONTENT.media.photoUrl);

  // Check existence + non-stub size with HTTP HEAD so zero video bytes are downloaded on reveal
  useEffect(() => {
    if (!videoUrl) {
      setHasValidVideo(false);
      return;
    }

    const controller = new AbortController();
    fetch(videoUrl, { method: 'HEAD', signal: controller.signal })
      .then((res) => {
        const len = Number(res.headers.get('content-length') ?? '0');
        setHasValidVideo(res.ok && (!Number.isFinite(len) || len === 0 || len >= 1024));
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setHasValidVideo(false);
        }
      });

    return () => controller.abort();
  }, [videoUrl]);

  return (
    <m.div
      initial={{ opacity: 0, y: 24, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
      className="glass-romantic-card relative z-20 mx-auto w-full max-w-xl sm:max-w-2xl rounded-3xl p-4 sm:p-6 md:p-7 shadow-2xl border border-rose-300/30"
    >
      {/* Soft blush & golden corner illumination */}
      <div className="pointer-events-none absolute -top-10 -left-10 h-32 w-32 rounded-full bg-rose-400/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-champagne-gold/15 blur-2xl" />

      {/* Optional Media Tab Toggle (only rendered when a valid local video is present) */}
      {hasValidVideo && (
        <div className="mb-3 flex justify-center">
          <div className="inline-flex items-center gap-1 rounded-full bg-burgundy-deep/75 p-1 border border-rose-300/25">
            <button
              type="button"
              onClick={() => setActiveTab('photo')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'photo'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'text-rose-200/80 hover:text-white'
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Photo Gift</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('video')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'video'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'text-rose-200/80 hover:text-white'
              }`}
            >
              <Film className="h-3.5 w-3.5" />
              <span>Video Surprise</span>
            </button>
          </div>
        </div>
      )}

      {/* Media Frame (Photo or Optional Video) */}
      <div className="relative mx-auto w-full max-w-[330px] sm:max-w-[390px]">
        <AnimatePresence mode="wait">
          {activeTab === 'video' && hasValidVideo && videoUrl ? (
            <m.div
              key="gift-video"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35 }}
              className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border-2 border-cream-100/90 bg-burgundy-950 shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
            >
              <ProtectedMediaFrame
                watermarkVariant="standard"
                clearBottomControls
                className="h-full w-full"
              >
                <ReliableVideoPlayer
                  src={videoUrl}
                  poster={photoUrl || undefined}
                  ariaLabel="Gift surprise video"
                  controls
                  preload="metadata"
                  isActive={activeTab === 'video'}
                  objectFit="cover"
                  onError={() => {
                    setHasValidVideo(false);
                    setActiveTab('photo');
                  }}
                />
              </ProtectedMediaFrame>
            </m.div>
          ) : (
            <m.div
              key="gift-photo"
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative rounded-2xl border-2 sm:border-[3px] border-[#fff8f0] bg-[#fdfcfb] p-2 sm:p-2.5 shadow-[0_16px_38px_rgba(0,0,0,0.48),0_0_24px_rgba(255,182,193,0.22)]"
            >
              {/* Decorative golden sparkle badge */}
              <div className="pointer-events-none absolute -top-2.5 -right-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-rose-500 to-champagne-gold text-white shadow-md">
                <Sparkles className="h-3.5 w-3.5" />
              </div>

              <ProtectedMediaFrame
                watermark={Boolean(!photoError && photoUrl)}
                watermarkVariant="standard"
                className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-burgundy-900/40"
              >
                {!photoError && photoUrl ? (
                  <Image
                    src={photoUrl}
                    alt={gift.media.photoAlt}
                    fill
                    priority
                    draggable={false}
                    sizes="(max-width: 640px) 330px, 390px"
                    onError={() => setPhotoError(true)}
                    className="object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-burgundy-900 via-burgundy-950 to-rose-950 p-4 text-center">
                    <Heart
                      className="h-10 w-10 text-rose-400 animate-heart-pulse mb-2"
                      fill="currentColor"
                    />
                    <span className="font-playfair italic text-sm text-cream-100">
                      Forever Cherished Together ❤️
                    </span>
                  </div>
                )}
              </ProtectedMediaFrame>

              {gift.media.photoCaption && (
                <p className="mt-1.5 text-center font-playfair italic text-xs sm:text-sm font-semibold text-burgundy-900">
                  {gift.media.photoCaption}
                </p>
              )}
            </m.div>
          )}
        </AnimatePresence>
      </div>

      {/* Special Romantic Message */}
      <m.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.6 }}
        className="mt-3.5 sm:mt-4 text-center px-1 sm:px-4"
      >
        <div className="mx-auto mb-2 flex items-center justify-center gap-2.5">
          <div className="h-px w-12 sm:w-16 bg-gradient-to-r from-transparent to-rose-400/60" />
          <Heart className="h-3.5 w-3.5 text-rose-400 fill-current animate-heart-pulse" />
          <div className="h-px w-12 sm:w-16 bg-gradient-to-l from-transparent to-rose-400/60" />
        </div>

        <p className="mx-auto max-w-lg font-sans text-xs sm:text-sm md:text-[15px] font-light text-cream-100/95 leading-relaxed">
          {gift.specialMessage}
        </p>
      </m.div>
    </m.div>
  );
}
