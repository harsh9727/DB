'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Music, VolumeX } from 'lucide-react';

import { resolveSafeMediaUrl } from '@/lib/media/mediaTypes';

interface StepMusicPlayerProps {
  musicUrl?: string;
}

/**
 * Manages per-screen background music across all birthday steps.
 * Automatically switches tracks when steps change, respects browser autoplay gestures,
 * pauses when tab is hidden or when MemoryLightbox photo/video music plays, and
 * provides a clean bottom-left mute/unmute toggle whenever the active screen has music.
 */
export const StepMusicPlayer = React.memo(function StepMusicPlayer({
  musicUrl,
}: StepMusicPlayerProps) {
  const cleanUrl = resolveSafeMediaUrl(musicUrl, '');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isLightboxAudioActive, setIsLightboxAudioActive] = useState(false);

  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;
  const lightboxActiveRef = useRef(isLightboxAudioActive);
  lightboxActiveRef.current = isLightboxAudioActive;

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

  // Load & play track whenever active step's musicUrl changes
  useEffect(() => {
    if (!cleanUrl) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
      }
      return;
    }

    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio();
      audio.loop = true;
      audio.preload = 'auto';
      audioRef.current = audio;
    }

    const attemptPlay = () => {
      if (
        !audio ||
        document.hidden ||
        isMutedRef.current ||
        lightboxActiveRef.current
      ) {
        return;
      }
      audio.volume = 0.42;
      audio.muted = false;
      audio.play().catch(() => {
        // Autoplay blocked until first user interaction; gesture listener below handles retry
      });
    };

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
    }

    attemptPlay();

    const handleGestureUnlock = () => {
      attemptPlay();
    };
    const handleVisibility = () => {
      if (!audio) return;
      if (document.hidden) {
        audio.pause();
      } else {
        attemptPlay();
      }
    };

    window.addEventListener('pointerdown', handleGestureUnlock, { passive: true });
    window.addEventListener('keydown', handleGestureUnlock, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('pointerdown', handleGestureUnlock);
      window.removeEventListener('keydown', handleGestureUnlock);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [cleanUrl]);

  // Synchronize mute & lightbox audio pause/resume on the active track
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !cleanUrl) return;

    if (isMuted || isLightboxAudioActive || document.hidden) {
      audio.pause();
    } else {
      audio.volume = 0.42;
      audio.muted = false;
      audio.play().catch(() => {});
    }
  }, [isMuted, isLightboxAudioActive, cleanUrl]);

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
