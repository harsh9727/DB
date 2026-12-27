'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';

import { resolveSafeMediaUrl } from '@/lib/media/mediaTypes';
import type { StepId } from '@/types/birthday.types';

interface StepMusicPlayerProps {
  activeStepId?: StepId;
  musicUrl?: string;
}

/**
 * Manages per-screen background music across all birthday steps.
 * - On Step 02 ("welcome"): automatically starts from 0:00 when active, immediately pauses &
 *   resets to 0:00 when leaving, restarts from 0:00 on return, respects per-visit manual mute,
 *   and offers Play/Pause + Mute/Unmute + subtle "Tap to enable music 🎵" autoplay fallback.
 * - On other steps: preserves clean per-screen looping track and mute toggle.
 */
export const StepMusicPlayer = React.memo(function StepMusicPlayer({
  activeStepId,
  musicUrl,
}: StepMusicPlayerProps) {
  const cleanUrl = resolveSafeMediaUrl(musicUrl, '');
  const isWelcomeStep = activeStepId === 'welcome';
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAutoplayBlocked, setIsAutoplayBlocked] = useState(false);
  const [isLightboxAudioActive, setIsLightboxAudioActive] = useState(false);

  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;
  const isPausedByUserRef = useRef(isPausedByUser);
  isPausedByUserRef.current = isPausedByUser;
  const lightboxActiveRef = useRef(isLightboxAudioActive);
  lightboxActiveRef.current = isLightboxAudioActive;
  const playAttemptIdRef = useRef(0);

  // Listen for Memories Lightbox audio events so photo/video audio never clashes with screen music
  useEffect(() => {
    const handleLightboxEvent = (event: Event) => {
      const custom = event as CustomEvent<boolean>;
      setIsLightboxAudioActive(Boolean(custom.detail));
    };
    window.addEventListener('birthday:lightbox-audio-active', handleLightboxEvent);
    return () => {
      window.removeEventListener('birthday:lightbox-audio-active', handleLightboxEvent);
    };
  }, []);

  // Reset per-visit controls when entering Step 02 and immediately stop+rewind when leaving Step 02
  useEffect(() => {
    if (isWelcomeStep) {
      isMutedRef.current = false;
      isPausedByUserRef.current = false;
      setIsMuted(false);
      setIsPausedByUser(false);
      setIsAutoplayBlocked(false);
    }

    return () => {
      if (isWelcomeStep && audioRef.current) {
        audioRef.current.pause();
        try {
          audioRef.current.currentTime = 0;
        } catch {
          // Ignore seek errors on unloaded media
        }
        setIsPlaying(false);
        setIsAutoplayBlocked(false);
      }
    };
  }, [isWelcomeStep]);

  // Load & play track whenever active step or musicUrl changes
  useEffect(() => {
    const attemptId = ++playAttemptIdRef.current;
    let effectCancelled = false;

    if (!cleanUrl) {
      if (audioRef.current) {
        audioRef.current.pause();
        try {
          audioRef.current.currentTime = 0;
        } catch {
          // Ignore seek error
        }
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
      }
      setIsPlaying(false);
      setIsAutoplayBlocked(false);
      return;
    }

    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio();
      audio.loop = true;
      audio.preload = 'auto';
      audioRef.current = audio;
    }

    let resolvedTarget = '';
    try {
      resolvedTarget = new URL(cleanUrl, window.location.origin).href;
    } catch {
      return;
    }

    if (audio.src !== resolvedTarget) {
      audio.pause();
      audio.src = cleanUrl;
      audio.currentTime = 0;
    } else if (isWelcomeStep) {
      audio.pause();
      audio.currentTime = 0;
    }

    let removeGestureListeners = () => {};

    const attemptPlay = () => {
      if (
        effectCancelled ||
        !audio ||
        document.hidden ||
        isMutedRef.current ||
        isPausedByUserRef.current ||
        lightboxActiveRef.current ||
        playAttemptIdRef.current !== attemptId
      ) {
        return;
      }
      audio.volume = 0.45;
      audio.muted = false;
      audio
        .play()
        .then(() => {
          if (effectCancelled || playAttemptIdRef.current !== attemptId) return;
          setIsAutoplayBlocked(false);
          setIsPlaying(true);
          removeGestureListeners();
        })
        .catch(() => {
          if (effectCancelled || playAttemptIdRef.current !== attemptId) return;
          setIsPlaying(false);
          if (isWelcomeStep) {
            setIsAutoplayBlocked(true);
          }
        });
    };

    const attachGestureListeners = () => {
      removeGestureListeners();
      const handleGestureUnlock = (event: Event) => {
        if (effectCancelled || playAttemptIdRef.current !== attemptId) {
          removeGestureListeners();
          return;
        }
        const target = event.target instanceof Element ? event.target : null;
        if (
          target?.closest('[data-music-control]') ||
          target?.closest('[data-no-audio-unlock]')
        ) {
          return;
        }
        attemptPlay();
      };

      window.addEventListener('pointerdown', handleGestureUnlock, { passive: true });
      window.addEventListener('keydown', handleGestureUnlock, { passive: true });
      removeGestureListeners = () => {
        window.removeEventListener('pointerdown', handleGestureUnlock);
        window.removeEventListener('keydown', handleGestureUnlock);
        removeGestureListeners = () => {};
      };
    };

    attachGestureListeners();
    attemptPlay();

    const handleVisibility = () => {
      if (effectCancelled || !audio || playAttemptIdRef.current !== attemptId) return;
      if (document.hidden) {
        audio.pause();
        setIsPlaying(false);
      } else {
        attemptPlay();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      effectCancelled = true;
      removeGestureListeners();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [cleanUrl, isWelcomeStep, activeStepId]);

  // Synchronize mute, pause, and lightbox pause/resume on the active track
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !cleanUrl) return;

    if (isMuted || isPausedByUser || isLightboxAudioActive || document.hidden) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.volume = 0.45;
      audio.muted = false;
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsAutoplayBlocked(false);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    }
  }, [isMuted, isPausedByUser, isLightboxAudioActive, cleanUrl]);

  // Dispose audio cleanly on full app unmount
  useEffect(() => {
    return () => {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        audioRef.current = null;
      }
    };
  }, []);

  if (!cleanUrl) {
    return null;
  }

  if (isWelcomeStep) {
    const statusLabel = isAutoplayBlocked
      ? 'Tap to enable'
      : isPausedByUser
      ? 'Paused'
      : isMuted
      ? 'Muted'
      : isPlaying
      ? 'Music On'
      : 'Paused';

    return (
      <>
        <div
          style={{ paddingTop: 'max(0.65rem, env(safe-area-inset-top))' }}
          className="fixed right-2 sm:right-6 top-0 z-40 pointer-events-none"
        >
          <div
            data-music-control="true"
            className="pointer-events-auto inline-flex min-h-[30px] sm:min-h-[32px] items-center gap-1 sm:gap-1.5 rounded-full px-1.5 sm:px-2.5 py-1 text-[11px] font-medium text-rose-200/95 glass-romantic shadow-md"
          >
            <button
              type="button"
              onClick={() => setIsPausedByUser((prev) => !prev)}
              aria-label={isPausedByUser || !isPlaying ? 'Play Step 02 music' : 'Pause Step 02 music'}
              className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full text-champagne-gold hover:bg-rose-500/25 transition-colors cursor-pointer"
            >
              {isPausedByUser || !isPlaying ? (
                <Play className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current" />
              ) : (
                <Pause className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsAutoplayBlocked(false);
                setIsMuted((prev) => !prev);
              }}
              aria-label={isMuted ? 'Unmute Step 02 music' : 'Mute Step 02 music'}
              className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full hover:bg-rose-500/25 transition-colors cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-rose-400" />
              ) : (
                <Volume2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-champagne-gold" />
              )}
            </button>

            <span className="hidden sm:inline-flex items-center gap-1 pr-1 text-[11px] text-rose-100/90 whitespace-nowrap">
              <Music className={`h-3 w-3 text-champagne-gold ${isPlaying && !isMuted ? 'animate-pulse' : 'opacity-60'}`} />
              <span>{statusLabel}</span>
            </span>
          </div>
        </div>

        {isAutoplayBlocked && !isMuted && !isPausedByUser && (
          <div
            style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
            className="fixed bottom-0 left-1/2 -translate-x-1/2 z-40 pointer-events-none"
          >
            <button
              type="button"
              data-music-control="true"
              onClick={() => {
                setIsAutoplayBlocked(false);
                setIsPausedByUser(false);
                setIsMuted(false);
                const audio = audioRef.current;
                if (audio) {
                  audio.volume = 0.45;
                  audio.muted = false;
                  audio
                    .play()
                    .then(() => setIsPlaying(true))
                    .catch(() => setIsAutoplayBlocked(true));
                }
              }}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-champagne/45 bg-burgundy-950/90 px-4 py-2 text-xs font-medium text-cream-50 shadow-xl backdrop-blur-md hover:bg-rose-600/90 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Tap to enable music 🎵</span>
            </button>
          </div>
        )}
      </>
    );
  }

  return (
    <div
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      className="fixed left-2.5 sm:left-5 bottom-0 z-40 pointer-events-none"
    >
      <button
        type="button"
        onClick={() => setIsMuted((prev) => !prev)}
        aria-label={isMuted ? 'Unmute screen background music' : 'Mute screen background music'}
        className="pointer-events-auto inline-flex min-h-[30px] sm:min-h-[32px] min-w-[32px] items-center justify-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1 text-[11px] font-medium text-rose-200/90 glass-romantic hover:text-white hover:border-rose-400/40 transition-all cursor-pointer shadow-md"
      >
        {isMuted ? (
          <VolumeX className="h-3.5 w-3.5 text-rose-400" />
        ) : (
          <Music className="h-3.5 w-3.5 text-champagne-gold animate-pulse" />
        )}
        <span className="hidden sm:inline">{isMuted ? 'Music Off' : 'Music'}</span>
      </button>
    </div>
  );
});
