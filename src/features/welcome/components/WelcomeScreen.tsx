'use client';

import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { m } from 'framer-motion';
import { Heart, Sparkles, Stars, ArrowRight, Volume2, VolumeX, Play, Pause, Music } from 'lucide-react';
import Image from 'next/image';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSiteContent } from '@/hooks/useSiteContent';
import { useActiveStepId } from '@/providers/ActiveStepProvider';
import { getVideoMimeType, resolveSafeMediaUrl } from '@/lib/media/mediaTypes';
import { registerActiveVideo, unregisterActiveVideo } from '@/lib/media/videoRegistry';
import { RomanticButton } from '@/components/ui/RomanticButton';
import { ProtectedMediaFrame } from '@/components/security/ProtectedMediaFrame';
import { StepModal } from '@/components/ui/StepModal';
import { useWelcomeStepAudio } from '../hooks/useWelcomeStepAudio';

interface WelcomeScreenProps {
  onNext?: () => void;
  hasNextStep?: boolean;
  hasStepMusic?: boolean;
}

/**
 * STEP 02: Birthday Welcome Screen ❤️
 * Premium two-column romantic split layout:
 * - Left: Polaroid photo/video showcase of the birthday girl with soft rose-gold trim & subtle sparkles
 * - Right: Celebratory badge, birthday headline, heart divider, dedication copy, and journey CTA
 * Stacks vertically on mobile (showcase first, content below).
 */
export function WelcomeScreen({
  onNext,
  hasNextStep = false,
  hasStepMusic = false,
}: WelcomeScreenProps) {
  const { general, fireworks } = useSiteContent();
  const activeStepId = useActiveStepId();
  const isStepActive = activeStepId === undefined || activeStepId === 'welcome';
  const reducedMotion = useReducedMotion();
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [hasValidWelcomeVideo, setHasValidWelcomeVideo] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [portraitError, setPortraitError] = useState(false);
  const [portraitVideoError, setPortraitVideoError] = useState(false);
  const [showCelebrationModal, setShowCelebrationModal] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const portraitVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const safeWelcomeVideo = resolveSafeMediaUrl(general.media.welcomeVideo, '');
  const safeWelcomeBg = resolveSafeMediaUrl(
    general.media.welcomeBackground,
    '/images/welcome-bg.jpg'
  );
  const safePortraitUrl = resolveSafeMediaUrl(
    general.media.welcomePhoto || fireworks.photoPath,
    '/images/birthday-girl.jpg'
  );
  const safePortraitVideoUrl = resolveSafeMediaUrl(
    general.media.welcomePortraitVideo,
    ''
  );
  const isPortraitVideo =
    general.media.welcomeMediaType === 'video' &&
    Boolean(safePortraitVideoUrl) &&
    !portraitVideoError;

  const {
    isMuted: isPortraitMuted,
    isPlaying: isPortraitPlaying,
    isAutoplayBlocked,
    status: welcomeAudioStatus,
    toggleMute: togglePortraitMute,
    togglePlayPause: togglePortraitPlayPause,
    enableMusicFromGesture,
  } = useWelcomeStepAudio({
    mediaRef: portraitVideoRef,
    isActive: isStepActive,
    hasVideo: isPortraitVideo,
    hasSeparateStepMusic: hasStepMusic,
    mediaKey: safePortraitVideoUrl,
  });

  // Reset media error state whenever configured URL changes
  useEffect(() => {
    setPortraitError(false);
    setPortraitVideoError(false);
  }, [safePortraitUrl, safePortraitVideoUrl]);

  // Dispose portrait showcase video on unmount/change
  useEffect(() => {
    const el = portraitVideoRef.current;
    return () => {
      if (el) {
        unregisterActiveVideo(el);
        try {
          el.pause();
          el.removeAttribute('src');
          el.load();
        } catch {
          // Ignore teardown errors
        }
      }
    };
  }, [safePortraitVideoUrl]);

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
        setHasValidWelcomeVideo(
          res.ok && (!Number.isFinite(len) || len === 0 || len >= 1024)
        );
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

  const handleNextClick = () => {
    if (hasNextStep && onNext) {
      onNext();
    } else {
      setShowCelebrationModal(true);
    }
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-y-auto overflow-x-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden px-3.5 sm:px-6 md:px-8 pt-14 sm:pt-16 pb-5 sm:pb-6">
      {/* Background Media Container */}
      <div
        data-protected-media="true"
        className="protected-media pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {hasValidWelcomeVideo && !videoError && !reducedMotion && (
          <video
            ref={videoRef}
            poster={safeWelcomeBg}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            draggable={false}
            onLoadedData={() => setVideoLoaded(true)}
            onError={() => setVideoError(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              videoLoaded ? 'opacity-35 scale-105' : 'opacity-0'
            }`}
          >
            <source src={safeWelcomeVideo} type={getVideoMimeType(safeWelcomeVideo)} />
          </video>
        )}

        {(!hasValidWelcomeVideo || !videoLoaded || videoError || reducedMotion) &&
          !imageError &&
          safeWelcomeBg && (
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

      {/* Main Split-Screen Container */}
      <m.section
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reducedMotion ? 0.25 : 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="glass-romantic-card relative z-20 mx-auto my-auto flex w-full max-w-full sm:max-w-xl md:max-w-3xl lg:max-w-[880px] flex-col md:flex-row items-center justify-center gap-3.5 min-[375px]:gap-5 sm:gap-6 md:gap-7 lg:gap-10 rounded-3xl px-4 sm:px-7 md:px-7 lg:px-8 py-4 min-[375px]:py-5 sm:py-7 md:py-8 lg:py-9 shadow-2xl"
      >
        {/* LEFT COLUMN (~45%): Prominent Media Frame (adapts to image/video ratio with zero cropping) */}
        <m.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: reducedMotion ? 0 : 0.08,
            duration: reducedMotion ? 0.25 : 0.65,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative flex w-full md:w-auto flex-shrink-0 items-center justify-center"
        >
          <div className="relative inline-flex max-w-full items-center justify-center">
            {/* Ambient soft glow halo behind the Polaroid frame */}
            <div className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-[radial-gradient(circle_at_center,_rgba(244,63,94,0.28)_0%,_rgba(230,198,135,0.14)_50%,_transparent_75%)] blur-xl" />

            {/* Tiny subtle decorative sparkles hugging outer Polaroid corners */}
            <Sparkles
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 -left-2.5 h-4 w-4 text-champagne-gold/85 animate-sparkle z-30"
            />
            <Sparkles
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2.5 -right-2.5 h-3.5 w-3.5 text-rose-300/85 animate-sparkle z-30"
            />

            {/* Self-fitting Polaroid frame: borders hug exact media aspect ratio with zero inner left/right gaps */}
            <div className="relative inline-flex max-w-full flex-col bg-gradient-to-b from-[#f8f7f5] via-[#f4f3f1] to-[#eceae7] p-2.5 pb-10 sm:p-3.5 sm:pb-12 md:p-4 md:pb-14 shadow-[0_22px_48px_rgba(0,0,0,0.58),0_2px_10px_rgba(0,0,0,0.25),inset_0_0_0_1px_rgba(0,0,0,0.06)]">
              {/* Media window tightly hugging uploaded photo or video */}
              <div className="relative inline-flex max-w-full items-center justify-center overflow-hidden bg-burgundy-deep/10 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.09)]">
                {isPortraitVideo ? (
                  <>
                    <ProtectedMediaFrame fit="intrinsic">
                      <video
                        ref={portraitVideoRef}
                        key={safePortraitVideoUrl}
                        poster={safePortraitUrl || undefined}
                        controls={reducedMotion}
                        controlsList="nodownload noplaybackrate"
                        disablePictureInPicture
                        muted={hasStepMusic || isPortraitMuted}
                        loop
                        playsInline
                        draggable={false}
                        preload={isStepActive ? 'auto' : 'none'}
                        onPlay={(e) => registerActiveVideo(e.currentTarget)}
                        onPause={(e) => unregisterActiveVideo(e.currentTarget)}
                        onEnded={(e) => unregisterActiveVideo(e.currentTarget)}
                        onError={() => setPortraitVideoError(true)}
                        className="block w-auto h-auto max-w-[min(68vw,250px)] min-[375px]:max-w-[min(70vw,280px)] sm:max-w-[min(60vw,320px)] md:max-w-full max-h-[min(32dvh,200px)] min-[375px]:max-h-[min(36dvh,260px)] sm:max-h-[min(40dvh,310px)] md:max-h-[min(56dvh,420px)] object-contain"
                      >
                        <source
                          src={safePortraitVideoUrl}
                          type={getVideoMimeType(safePortraitVideoUrl)}
                        />
                      </video>
                    </ProtectedMediaFrame>

                    {!reducedMotion && !hasStepMusic && (
                      <button
                        type="button"
                        data-music-control="true"
                        onClick={togglePortraitMute}
                        aria-label={isPortraitMuted ? 'Unmute welcome video' : 'Mute welcome video'}
                        className="absolute bottom-2 right-2 z-30 inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-burgundy-950/75 text-cream-50 border border-champagne/40 backdrop-blur-md hover:bg-rose-600/85 transition-colors shadow-lg cursor-pointer"
                      >
                        {isPortraitMuted ? (
                          <VolumeX className="h-3.5 w-3.5 text-rose-200" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5 text-champagne-gold" />
                        )}
                      </button>
                    )}
                  </>
                ) : !portraitError && safePortraitUrl ? (
                  <ProtectedMediaFrame fit="intrinsic">
                    <Image
                      src={safePortraitUrl}
                      alt={`${general.recipientName} Birthday Portrait`}
                      width={900}
                      height={1200}
                      priority
                      draggable={false}
                      sizes="(max-width: 767px) 70vw, (max-width: 1024px) 36vw, 360px"
                      className="block w-auto h-auto max-w-[min(68vw,250px)] min-[375px]:max-w-[min(70vw,280px)] sm:max-w-[min(60vw,320px)] md:max-w-full max-h-[min(32dvh,200px)] min-[375px]:max-h-[min(36dvh,260px)] sm:max-h-[min(40dvh,310px)] md:max-h-[min(56dvh,420px)] object-contain"
                      onError={() => setPortraitError(true)}
                    />
                  </ProtectedMediaFrame>
                ) : (
                  <div className="flex aspect-[4/5] w-[min(58vw,210px)] md:w-[min(100%,280px)] flex-col items-center justify-center bg-gradient-to-br from-burgundy-800 via-burgundy-900 to-burgundy-velvet p-4 text-center">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-champagne/35 bg-rose-500/20 text-rose-300">
                      <Heart className="h-7 w-7 animate-heart-pulse" fill="currentColor" />
                    </div>
                    <p className="font-playfair italic text-base text-cream-100">
                      {general.recipientName}
                    </p>
                    <p className="mt-1 text-xs text-rose-200/70 font-sans">
                      Upload portrait or video in Admin Panel
                    </p>
                  </div>
                )}

                {/* Subtle warm inner edge depth */}
                <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_14px_rgba(27,3,7,0.14)]" />
              </div>

              {/* Pink satin bow on top-right Polaroid corner */}
              <Image
                src="/images/polaroid-bow.webp"
                alt=""
                aria-hidden="true"
                width={138}
                height={144}
                priority
                className="pointer-events-none absolute -top-3.5 -right-3.5 sm:-top-4 sm:-right-4 md:-top-5 md:-right-5 z-30 h-auto w-11 sm:w-14 md:w-[68px] select-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.22)]"
              />

              {/* Pink tulips bouquet sticker on bottom-left Polaroid corner */}
              <Image
                src="/images/polaroid-tulips.webp"
                alt=""
                aria-hidden="true"
                width={140}
                height={248}
                priority
                className="pointer-events-none absolute -bottom-1.5 -left-3.5 sm:-bottom-2 sm:-left-4 md:-bottom-2.5 md:-left-5 z-30 h-auto w-11 sm:w-14 md:w-[68px] select-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.22)]"
              />

              {/* Hand-drawn heart doodle in the bottom-right Polaroid chin */}
              <Image
                src="/images/polaroid-heart.webp"
                alt=""
                aria-hidden="true"
                width={64}
                height={66}
                priority
                className="pointer-events-none absolute bottom-2 right-5 sm:bottom-2.5 sm:right-7 md:bottom-3 md:right-9 z-30 h-auto w-5 sm:w-6 md:w-7 select-none opacity-85"
              />
            </div>
          </div>
        </m.div>

        {/* RIGHT COLUMN (~55%): Preserved Birthday Message & Journey CTA */}
        <m.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: reducedMotion ? 0 : 0.14,
            duration: reducedMotion ? 0.25 : 0.6,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="flex w-full md:flex-1 md:min-w-0 flex-col items-center text-center"
        >
          {/* 1. Badge */}
          <m.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reducedMotion ? 0 : 0.18, duration: 0.45 }}
            className="mb-2.5 sm:mb-4 inline-flex max-w-full items-center gap-1.5 sm:gap-2 rounded-full border border-champagne/30 bg-burgundy-deep/70 px-3 sm:px-4 py-1 sm:py-1.5 text-[10.5px] sm:text-xs md:text-sm font-medium text-champagne shadow-inner"
          >
            <Sparkles className="h-3.5 w-3.5 flex-shrink-0 text-champagne-gold animate-spin-slow" />
            <span className="truncate">{general.welcomeBadge}</span>
            <Stars className="h-3.5 w-3.5 flex-shrink-0 text-champagne-gold" />
          </m.div>

          {/* 2. Main Heading */}
          <m.h1
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reducedMotion ? 0 : 0.22, duration: 0.55 }}
            className="mb-2 sm:mb-4 font-playfair italic text-[clamp(1.45rem,6vw,3.35rem)] md:text-[clamp(2rem,3.8vw,3.35rem)] font-semibold tracking-normal text-cream-50 leading-[1.15] text-glow"
          >
            {general.welcomeMessage}
          </m.h1>

          {/* 3. Decorative Heart Divider */}
          <m.div
            initial={reducedMotion ? { opacity: 0 } : { scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ delay: reducedMotion ? 0 : 0.28, duration: 0.5 }}
            className="my-2 sm:my-4 flex items-center justify-center gap-3 origin-center"
          >
            <div className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent via-rose-400/60 to-rose-400" />
            <Heart
              className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 text-rose-400 animate-heart-pulse drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]"
              fill="currentColor"
            />
            <div className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent via-rose-400/60 to-rose-400" />
          </m.div>

          {/* 4. Description */}
          <m.p
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reducedMotion ? 0 : 0.32, duration: 0.5 }}
            className="mx-auto max-w-lg text-xs sm:text-sm md:text-base lg:text-[17px] font-light text-rose-100/90 leading-relaxed font-sans"
          >
            {general.welcomeSubtitle}
          </m.p>

          {/* 5. CTA Button */}
          <m.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reducedMotion ? 0 : 0.38, duration: 0.5 }}
            className="mt-3.5 sm:mt-6 flex flex-col items-center"
          >
            <RomanticButton
              size="md"
              onClick={handleNextClick}
              data-no-audio-unlock="true"
              className="!min-h-[42px] px-5 sm:px-8 py-2 sm:py-2.5 text-xs sm:text-sm md:text-base hover:shadow-[0_0_28px_rgba(244,63,94,0.55)]"
            >
              <span className="whitespace-nowrap">{general.welcomeCtaLabel}</span>
              <ArrowRight className="h-4 w-4 flex-shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
            </RomanticButton>
          </m.div>
        </m.div>
      </m.section>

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

      {/* Fixed viewport Step 02 Audio Controls rendered via portal so StepTransition transforms never shift fixed coordinates */}
      {isMounted &&
        isStepActive &&
        isPortraitVideo &&
        !hasStepMusic &&
        createPortal(
          <>
            <div
              style={{ paddingTop: 'max(0.65rem, env(safe-area-inset-top))' }}
              className="fixed right-2 sm:right-6 top-0 z-40 pointer-events-none"
            >
              <div
                data-music-control="true"
                className="pointer-events-auto inline-flex min-h-[30px] sm:min-h-[32px] items-center gap-0.5 sm:gap-1.5 rounded-full px-1.5 sm:px-2.5 py-1 text-[11px] font-medium text-rose-200/95 glass-romantic shadow-md"
              >
                <button
                  type="button"
                  onClick={togglePortraitPlayPause}
                  aria-label={isPortraitPlaying ? 'Pause welcome music' : 'Play welcome music'}
                  className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full text-champagne-gold hover:bg-rose-500/25 transition-colors cursor-pointer"
                >
                  {isPortraitPlaying ? (
                    <Pause className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current" />
                  ) : (
                    <Play className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={togglePortraitMute}
                  aria-label={isPortraitMuted ? 'Unmute welcome music' : 'Mute welcome music'}
                  className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full hover:bg-rose-500/25 transition-colors cursor-pointer"
                >
                  {isPortraitMuted ? (
                    <VolumeX className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-rose-400" />
                  ) : (
                    <Volume2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-champagne-gold" />
                  )}
                </button>

                <span className="hidden sm:inline-flex items-center gap-1 pr-1 text-[11px] text-rose-100/90 whitespace-nowrap">
                  <Music
                    className={`h-3 w-3 text-champagne-gold ${
                      welcomeAudioStatus === 'playing' ? 'animate-pulse' : 'opacity-60'
                    }`}
                  />
                  <span>
                    {welcomeAudioStatus === 'blocked'
                      ? 'Tap to enable'
                      : welcomeAudioStatus === 'paused'
                      ? 'Paused'
                      : welcomeAudioStatus === 'muted'
                      ? 'Muted'
                      : 'Music On'}
                  </span>
                </span>
              </div>
            </div>

            {isAutoplayBlocked && (
              <div
                style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
                className="fixed bottom-0 left-1/2 -translate-x-1/2 z-40 pointer-events-none"
              >
                <button
                  type="button"
                  data-music-control="true"
                  onClick={enableMusicFromGesture}
                  className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-champagne/45 bg-burgundy-950/90 px-4 py-2 text-xs font-medium text-cream-50 shadow-xl backdrop-blur-md hover:bg-rose-600/90 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Tap to enable music 🎵</span>
                </button>
              </div>
            )}
          </>,
          document.body
        )}
    </div>
  );
}
