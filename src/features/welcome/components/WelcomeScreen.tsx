'use client';

import React, { useEffect, useState, useRef } from 'react';
import { m } from 'framer-motion';
import { Heart, Sparkles, Stars, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { fireSideConfetti } from '@/lib/effects/confettiBurst';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSiteContent } from '@/hooks/useSiteContent';
import { getVideoMimeType, resolveSafeMediaUrl } from '@/lib/media/mediaTypes';
import { RomanticButton } from '@/components/ui/RomanticButton';
import { StepModal } from '@/components/ui/StepModal';

interface WelcomeScreenProps {
  onNext?: () => void;
  hasNextStep?: boolean;
}

export function WelcomeScreen({ onNext, hasNextStep = false }: WelcomeScreenProps) {
  const { general } = useSiteContent();
  const reducedMotion = useReducedMotion();
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [hasValidWelcomeVideo, setHasValidWelcomeVideo] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [showCelebrationModal, setShowCelebrationModal] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const safeWelcomeVideo = resolveSafeMediaUrl(general.media.welcomeVideo, '');
  const safeWelcomeBg = resolveSafeMediaUrl(general.media.welcomeBackground, '/images/welcome-bg.jpg');

  // Avoid issuing failing video decoder requests for tiny placeholder files (< 1 KB)
  useEffect(() => {
    if (!safeWelcomeVideo || reducedMotion) {
      setHasValidWelcomeVideo(false);
      return;
    }

    const controller = new AbortController();
    fetch(safeWelcomeVideo, { method: 'HEAD', signal: controller.signal })
      .then((res) => {
        const len = Number(res.headers.get('content-length') ?? '0');
        setHasValidWelcomeVideo(res.ok && (!Number.isFinite(len) || len === 0 || len >= 1024));
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setHasValidWelcomeVideo(false);
        }
      });

    return () => controller.abort();
  }, [safeWelcomeVideo, reducedMotion]);

  useEffect(() => {
    const videoEl = videoRef.current;
    return () => {
      if (videoEl) {
        try {
          videoEl.pause();
          videoEl.removeAttribute('src');
          videoEl.load();
        } catch {
          // Ignore teardown errors
        }
      }
    };
  }, [safeWelcomeVideo]);

  useEffect(() => {
    return fireSideConfetti({
      durationMs: 1200,
      particleCount: 3,
      spread: 55,
      originXOffset: 0,
      originY: 0.7,
      colors: ['#f43f5e', '#fb7185', '#ffe4e6', '#d4af37', '#ffffff'],
    });
  }, []);

  const handleNextClick = () => {
    if (hasNextStep && onNext) {
      onNext();
    } else {
      setShowCelebrationModal(true);
    }
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-y-auto overflow-x-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden px-3.5 sm:px-6 pt-14 sm:pt-16 pb-6">
      {/* Background Media Container */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {hasValidWelcomeVideo && !videoError && !reducedMotion && (
          <video
            ref={videoRef}
            poster={safeWelcomeBg}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onLoadedData={() => setVideoLoaded(true)}
            onError={() => setVideoError(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              videoLoaded ? 'opacity-35 scale-105' : 'opacity-0'
            }`}
          >
            <source src={safeWelcomeVideo} type={getVideoMimeType(safeWelcomeVideo)} />
          </video>
        )}

        {(!hasValidWelcomeVideo || !videoLoaded || videoError || reducedMotion) && !imageError && safeWelcomeBg && (
          <Image
            src={safeWelcomeBg}
            alt="Romantic Welcome Scene"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-30 transition-opacity duration-1000"
            onError={() => setImageError(true)}
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-burgundy-velvet via-burgundy-900/70 to-burgundy-950/80" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(244,63,94,0.22)_0%,_transparent_75%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(212,175,55,0.12)_0%,_transparent_60%)]" />
      </div>

      {/* Main Glass Content Box */}
      <m.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="glass-romantic-card relative z-20 mx-auto my-auto w-full max-w-2xl rounded-3xl px-5 sm:px-10 md:px-12 py-6 sm:py-9 text-center shadow-2xl"
      >
        <m.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mx-auto mb-3.5 sm:mb-5 inline-flex max-w-full items-center gap-1.5 sm:gap-2 rounded-full border border-champagne/30 bg-burgundy-deep/70 px-3 sm:px-4.5 py-1.5 text-[11px] sm:text-sm font-medium text-champagne shadow-inner"
        >
          <Sparkles className="h-3.5 w-3.5 flex-shrink-0 text-champagne-gold animate-spin-slow" />
          <span className="truncate">{general.welcomeBadge}</span>
          <Stars className="h-3.5 w-3.5 flex-shrink-0 text-champagne-gold" />
        </m.div>

        <m.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
          className="mb-3 sm:mb-5 font-playfair italic text-[clamp(1.75rem,7.2vw,3.75rem)] font-semibold tracking-normal text-cream-50 leading-[1.18] sm:leading-[1.22] text-glow"
        >
          {general.welcomeMessage}
        </m.h1>

        <m.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.45, duration: 0.7 }}
          className="my-3.5 sm:my-5 flex items-center justify-center gap-3"
        >
          <div className="h-px w-12 sm:w-24 bg-gradient-to-r from-transparent via-rose-400/50 to-rose-400" />
          <Heart className="h-4.5 w-4.5 sm:h-5 sm:w-5 text-rose-400 animate-heart-pulse drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]" fill="currentColor" />
          <div className="h-px w-12 sm:w-24 bg-gradient-to-l from-transparent via-rose-400/50 to-rose-400" />
        </m.div>

        <m.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          className="mx-auto max-w-lg text-sm sm:text-base md:text-lg font-light text-rose-100/90 leading-relaxed font-sans"
        >
          {general.welcomeSubtitle}
        </m.p>

        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.7 }}
          className="mt-5 sm:mt-7 flex flex-col items-center"
        >
          <RomanticButton
            size="md"
            onClick={handleNextClick}
            className="!min-h-[42px] px-5 sm:px-8 py-2 sm:py-2.5 text-xs sm:text-sm md:text-base"
          >
            <span className="whitespace-nowrap">{general.welcomeCtaLabel}</span>
            <ArrowRight className="h-4 w-4 flex-shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
          </RomanticButton>
        </m.div>
      </m.div>

      <StepModal
        isOpen={showCelebrationModal}
        icon={
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-400 text-white shadow-lg shadow-rose-500/30">
            <Heart className="h-7 w-7 animate-heart-pulse" fill="currentColor" />
          </div>
        }
        title="Our Journey Has Begun! ❤️"
        description="Every chapter with you is a treasure. The upcoming surprises (special messages, photo memories, and our love letter) are being prepared with all my heart."
        actionLabel="Close & Enjoy the Moment ❤️"
        onClose={() => setShowCelebrationModal(false)}
      />
    </div>
  );
}
