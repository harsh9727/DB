'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { m, AnimatePresence } from 'framer-motion';
import {
  X,
  Heart,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Music,
  Volume2,
  VolumeX,
} from 'lucide-react';
import Image from 'next/image';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ProtectedMediaFrame } from '@/components/security/ProtectedMediaFrame';
import { ReliableVideoPlayer } from '@/components/ui/ReliableVideoPlayer';
import { resolveSafeMediaUrl } from '@/lib/media/mediaTypes';
import type { MemoryItem } from '../constants/memoriesData';

interface MemoryLightboxProps {
  memory: MemoryItem | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function MemoryLightbox({
  memory,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: MemoryLightboxProps) {
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMusicMuted, setIsMusicMuted] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isMusicMutedRef = useRef(isMusicMuted);
  isMusicMutedRef.current = isMusicMuted;

  const safeVideo = resolveSafeMediaUrl(memory?.video, '');
  const safeImage = resolveSafeMediaUrl(memory?.image, '');
  const isVideo = memory?.mediaType === 'video' && Boolean(safeVideo);
  const photoMusicSrc = !isVideo ? resolveSafeMediaUrl(memory?.music, '') : '';

  useEffect(() => {
    setMediaError(false);
  }, [memory?.id]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Notify global StepMusicPlayer whenever lightbox owns audio (photo music or video)
  useEffect(() => {
    const ownsAudio = Boolean(memory && (isVideo || photoMusicSrc));
    window.dispatchEvent(
      new CustomEvent<boolean>('birthday:lightbox-audio-active', { detail: ownsAudio })
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent<boolean>('birthday:lightbox-audio-active', { detail: false })
      );
    };
  }, [memory, isVideo, photoMusicSrc]);

  // Manage per-photo music playback inside lightbox (do not restart track on mute toggle)
  useEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl || !photoMusicSrc) {
      setIsMusicPlaying(false);
      return;
    }

    audioEl.currentTime = 0;
    audioEl.volume = 0.65;
    audioEl.muted = isMusicMutedRef.current;

    if (!isMusicMutedRef.current) {
      audioEl
        .play()
        .then(() => {
          setIsMusicPlaying(true);
        })
        .catch(() => {
          setIsMusicPlaying(false);
        });
    }

    return () => {
      audioEl.pause();
      audioEl.currentTime = 0;
      setIsMusicPlaying(false);
    };
  }, [photoMusicSrc, memory?.id]);

  const handleToggleMusic = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audioEl = audioRef.current;
    if (!audioEl) return;

    if (isMusicPlaying && !isMusicMuted) {
      audioEl.pause();
      setIsMusicPlaying(false);
    } else {
      audioEl.muted = false;
      setIsMusicMuted(false);
      audioEl
        .play()
        .then(() => setIsMusicPlaying(true))
        .catch(() => setIsMusicPlaying(false));
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && onPrev && hasPrev) {
        onPrev();
      } else if (e.key === 'ArrowRight' && onNext && hasNext) {
        onNext();
      }
    };

    if (memory) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [memory, onClose, onPrev, onNext, hasPrev, hasNext]);

  const lightboxContent = (
    <AnimatePresence>
      {memory && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/80 backdrop-blur-md cursor-zoom-out select-none"
        >
          {/* Lightbox Polaroid Card */}
          <div
            key={memory.id}
            onClick={(e) => e.stopPropagation()}
            className="relative flex flex-col items-center max-w-xl w-full max-h-[92dvh] overflow-y-auto rounded-2xl sm:rounded-3xl bg-[#fefcf9] p-3 sm:p-5 shadow-[0_25px_60px_rgba(0,0,0,0.65)] border-4 sm:border-[5px] border-white cursor-default"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              aria-label="Close Lightbox"
              className="absolute top-2 right-2 sm:top-3 sm:right-3 z-30 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-burgundy-950/75 text-cream-50 hover:bg-rose-600 transition-colors duration-200 shadow-md cursor-pointer"
            >
              <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>

            {/* Left Nav Button */}
            {onPrev && hasPrev && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPrev();
                }}
                aria-label="Previous Memory"
                className="absolute left-2 sm:left-4 top-[34%] sm:top-1/2 -translate-y-1/2 z-30 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-burgundy-950/80 text-white hover:bg-rose-600 shadow-lg transition-transform hover:scale-105 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}

            {/* Right Nav Button */}
            {onNext && hasNext && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onNext();
                }}
                aria-label="Next Memory"
                className="absolute right-2 sm:right-4 top-[34%] sm:top-1/2 -translate-y-1/2 z-30 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-burgundy-950/80 text-white hover:bg-rose-600 shadow-lg transition-transform hover:scale-105 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}

            {/* Photo or Video Container */}
            <ProtectedMediaFrame
              watermark={Boolean(isVideo || (!mediaError && safeImage))}
              watermarkVariant="standard"
              clearBottomControls={isVideo}
              className="relative w-full h-[38dvh] min-h-[190px] sm:h-[50dvh] rounded-xl sm:rounded-2xl overflow-hidden bg-neutral-900 shadow-inner flex items-center justify-center flex-shrink-0"
            >
              {isVideo ? (
                <ReliableVideoPlayer
                  src={safeVideo}
                  poster={safeImage || undefined}
                  ariaLabel={memory.title}
                  controls
                  autoPlay={!reducedMotion}
                  preload="auto"
                  isActive={Boolean(memory)}
                  objectFit="contain"
                />
              ) : mediaError || !safeImage ? (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-burgundy-900 to-rose-950">
                  <Heart className="h-12 w-12 text-rose-400/80" fill="currentColor" />
                </div>
              ) : (
                <>
                  <Image
                    src={safeImage}
                    alt={memory.title}
                    fill
                    priority
                    draggable={false}
                    sizes="(max-width: 640px) 92vw, 576px"
                    onError={() => setMediaError(true)}
                    className="object-contain"
                  />

                  {/* Per-Photo Music Audio & Pill Control */}
                  {photoMusicSrc && (
                    <>
                      <audio
                        ref={audioRef}
                        src={photoMusicSrc}
                        loop
                        playsInline
                        preload="metadata"
                      />
                      <button
                        type="button"
                        onClick={handleToggleMusic}
                        className="absolute bottom-3 left-3 z-30 inline-flex items-center gap-1.5 rounded-full bg-black/65 hover:bg-black/80 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-sm border border-white/20 shadow-md transition-all cursor-pointer"
                      >
                        <Music className="h-3 w-3 text-amber-300" />
                        {isMusicPlaying && !isMusicMuted ? (
                          <>
                            <Volume2 className="h-3.5 w-3.5 text-rose-300 animate-pulse" />
                            <span>Playing Song</span>
                          </>
                        ) : (
                          <>
                            <VolumeX className="h-3.5 w-3.5 text-neutral-300" />
                            <span>Tap to Play Song</span>
                          </>
                        )}
                      </button>
                    </>
                  )}
                </>
              )}
            </ProtectedMediaFrame>

            {/* Polaroid Chin: Date, Title & Caption Below Image */}
            <div className="mt-2.5 sm:mt-3.5 w-full text-center px-2">
              <div className="flex items-center justify-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                  <Calendar className="h-3 w-3 text-rose-500" />
                  {memory.date}
                </span>
              </div>

              <h3 className="font-playfair italic text-lg sm:text-2xl font-bold text-burgundy-950 mb-1 leading-tight">
                {memory.title}
              </h3>

              <p className="font-sans italic text-xs sm:text-sm text-rose-800 font-medium flex items-center justify-center gap-1.5 mb-1">
                <Heart className="h-3.5 w-3.5 text-rose-500 fill-current" />
                <span>{memory.caption}</span>
                <Heart className="h-3.5 w-3.5 text-rose-500 fill-current" />
              </p>
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );

  if (!mounted) return null;
  return createPortal(lightboxContent, document.body);
}
