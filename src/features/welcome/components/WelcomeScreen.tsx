'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, Stars, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import confetti from 'canvas-confetti';
import { useSiteContent } from '@/hooks/useSiteContent';
import { RomanticButton } from '@/components/ui/RomanticButton';
import { StepModal } from '@/components/ui/StepModal';

interface WelcomeScreenProps {
  onNext?: () => void;
  hasNextStep?: boolean;
}

export function WelcomeScreen({ onNext, hasNextStep = false }: WelcomeScreenProps) {
  const { general } = useSiteContent();
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [showCelebrationModal, setShowCelebrationModal] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const end = Date.now() + 1200;
    const colors = ['#f43f5e', '#fb7185', '#ffe4e6', '#d4af37', '#ffffff'];
    let rafId = 0;

    const frame = () => {
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0, y: 0.7 }, colors });
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1, y: 0.7 }, colors });
      if (Date.now() < end) {
        rafId = requestAnimationFrame(frame);
      }
    };
    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleNextClick = () => {
    if (hasNextStep && onNext) {
      onNext();
    } else {
      setShowCelebrationModal(true);
    }
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-y-auto px-3.5 sm:px-6 pt-14 sm:pt-16 pb-6">
      {/* Background Media Container */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {!videoError && (
          <video
            ref={videoRef}
            src={general.media.welcomeVideo}
            autoPlay
            muted
            loop
            playsInline
            onLoadedData={() => setVideoLoaded(true)}
            onError={() => setVideoError(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              videoLoaded ? 'opacity-35 scale-105' : 'opacity-0'
            }`}
          />
        )}

        {(!videoLoaded || videoError) && !imageError && (
          <Image
            src={general.media.welcomeBackground}
            alt="Romantic Welcome Scene"
            fill
            priority
            className="object-cover object-center opacity-30 transition-opacity duration-1000"
            onError={() => setImageError(true)}
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-burgundy-velvet via-burgundy-900/70 to-burgundy-950/80" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(244,63,94,0.22)_0%,_transparent_75%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(212,175,55,0.12)_0%,_transparent_60%)]" />
      </div>

      {/* Main Glass Content Box */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="glass-romantic-card relative z-20 mx-auto my-auto w-full max-w-2xl rounded-3xl px-5 sm:px-10 md:px-12 py-6 sm:py-9 text-center shadow-2xl"
      >
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mx-auto mb-3.5 sm:mb-5 inline-flex max-w-full items-center gap-1.5 sm:gap-2 rounded-full border border-champagne/30 bg-burgundy-deep/70 px-3 sm:px-4.5 py-1.5 text-[11px] sm:text-sm font-medium text-champagne shadow-inner"
        >
          <Sparkles className="h-3.5 w-3.5 flex-shrink-0 text-champagne-gold animate-spin-slow" />
          <span className="truncate">{general.welcomeBadge}</span>
          <Stars className="h-3.5 w-3.5 flex-shrink-0 text-champagne-gold" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
          className="mb-3 sm:mb-5 font-playfair italic text-[clamp(1.75rem,7.2vw,3.75rem)] font-semibold tracking-normal text-cream-50 leading-[1.18] sm:leading-[1.22] text-glow"
        >
          {general.welcomeMessage}
        </motion.h1>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.45, duration: 0.7 }}
          className="my-3.5 sm:my-5 flex items-center justify-center gap-3"
        >
          <div className="h-px w-12 sm:w-24 bg-gradient-to-r from-transparent via-rose-400/50 to-rose-400" />
          <Heart className="h-4.5 w-4.5 sm:h-5 sm:w-5 text-rose-400 animate-heart-pulse drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]" fill="currentColor" />
          <div className="h-px w-12 sm:w-24 bg-gradient-to-l from-transparent via-rose-400/50 to-rose-400" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          className="mx-auto max-w-lg text-sm sm:text-base md:text-lg font-light text-rose-100/90 leading-relaxed font-sans"
        >
          {general.welcomeSubtitle}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.7 }}
          className="mt-5 sm:mt-7 flex flex-col items-center"
        >
          <RomanticButton size="lg" onClick={handleNextClick}>
            <span className="whitespace-nowrap">{general.welcomeCtaLabel}</span>
            <ArrowRight className="h-4.5 w-4.5 sm:h-5 sm:w-5 flex-shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
          </RomanticButton>
        </motion.div>
      </motion.div>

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
