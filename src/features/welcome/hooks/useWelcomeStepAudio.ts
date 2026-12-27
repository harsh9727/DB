'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type WelcomeAudioStatus = 'playing' | 'paused' | 'muted' | 'blocked';

interface UseWelcomeStepAudioOptions {
  mediaRef: React.RefObject<HTMLVideoElement | null>;
  /** True only while Step 02 is the currently selected step (turns false immediately on navigation). */
  isActive: boolean;
  /** True when left-side showcase renders a valid video element. */
  hasVideo: boolean;
  /** True when a separate Step 02 background music file is active in StepMusicPlayer. */
  hasSeparateStepMusic: boolean;
  /** Current video URL, used to re-sync playback when media changes. */
  mediaKey: string;
}

interface UseWelcomeStepAudioReturn {
  isMuted: boolean;
  isPlaying: boolean;
  isAutoplayBlocked: boolean;
  status: WelcomeAudioStatus;
  toggleMute: () => void;
  togglePlayPause: () => void;
  enableMusicFromGesture: () => void;
}

const WELCOME_VIDEO_VOLUME = 0.72;

/**
 * Orchestrates single-source audio playback for Step 02's showcase video:
 * - Resets to 0:00 and attempts unmuted autoplay on every fresh entry to Step 02
 * - Immediately pauses and resets to 0:00 when leaving Step 02 or unmounting
 * - Keeps video muted when a separate CMS step music track is configured
 * - Handles browser autoplay blocks gracefully with gesture unlock + status feedback
 * - Preserves manual mute state for the duration of the current Step 02 visit
 */
export function useWelcomeStepAudio({
  mediaRef,
  isActive,
  hasVideo,
  hasSeparateStepMusic,
  mediaKey,
}: UseWelcomeStepAudioOptions): UseWelcomeStepAudioReturn {
  const [isMuted, setIsMuted] = useState(hasSeparateStepMusic);
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAutoplayBlocked, setIsAutoplayBlocked] = useState(false);

  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;
  const isPausedByUserRef = useRef(isPausedByUser);
  isPausedByUserRef.current = isPausedByUser;
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;
  const hasSeparateMusicRef = useRef(hasSeparateStepMusic);
  hasSeparateMusicRef.current = hasSeparateStepMusic;
  const playbackAttemptRef = useRef(0);

  const shouldOwnAudio = isActive && hasVideo && !hasSeparateStepMusic;

  // Synchronize video element audio/playback lifecycle with active Step 02 state
  useEffect(() => {
    const video = mediaRef.current;
    const attemptId = ++playbackAttemptRef.current;
    let effectCancelled = false;

    if (!video || !hasVideo) {
      setIsPlaying(false);
      setIsAutoplayBlocked(false);
      return;
    }

    // Leaving Step 02 -> immediately stop and rewind to 0:00 so no audio lingers during exit animation
    if (!isActive) {
      video.pause();
      video.muted = true;
      try {
        video.currentTime = 0;
      } catch {
        // Ignore seek error before metadata loads
      }
      setIsPlaying(false);
      setIsAutoplayBlocked(false);
      setIsPausedByUser(false);
      return;
    }

    // Separate CMS music owns audio -> keep left video strictly muted visual-only
    if (hasSeparateStepMusic) {
      isMutedRef.current = true;
      setIsMuted(true);
      setIsAutoplayBlocked(false);
      setIsPausedByUser(false);
      video.muted = true;
      try {
        video.currentTime = 0;
      } catch {
        // Ignore seek error before metadata loads
      }
      video
        .play()
        .then(() => {
          if (!effectCancelled && playbackAttemptRef.current === attemptId) setIsPlaying(true);
        })
        .catch(() => {});
      return () => {
        effectCancelled = true;
        video.pause();
        video.muted = true;
      };
    }

    // Fresh Step 02 visit with video audio as single source
    isMutedRef.current = false;
    isPausedByUserRef.current = false;
    setIsMuted(false);
    setIsPausedByUser(false);
    setIsAutoplayBlocked(false);

    try {
      video.currentTime = 0;
    } catch {
      // Ignore seek error before metadata loads
    }

    let removeGestureListeners = () => {};

    const attachOneTimeGestureUnlock = () => {
      removeGestureListeners();

      const onGesture = (event: Event) => {
        if (
          effectCancelled ||
          !isActiveRef.current ||
          hasSeparateMusicRef.current ||
          isMutedRef.current ||
          isPausedByUserRef.current ||
          playbackAttemptRef.current !== attemptId
        ) {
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

        removeGestureListeners();
        video.muted = false;
        video.volume = WELCOME_VIDEO_VOLUME;
        video
          .play()
          .then(() => {
            if (effectCancelled || playbackAttemptRef.current !== attemptId) return;
            isMutedRef.current = false;
            setIsMuted(false);
            setIsAutoplayBlocked(false);
            setIsPlaying(true);
          })
          .catch(() => {
            video.muted = true;
            if (!effectCancelled) setIsAutoplayBlocked(true);
          });
      };

      window.addEventListener('pointerdown', onGesture, { passive: true });
      window.addEventListener('keydown', onGesture, { passive: true });
      removeGestureListeners = () => {
        window.removeEventListener('pointerdown', onGesture);
        window.removeEventListener('keydown', onGesture);
        removeGestureListeners = () => {};
      };
    };

    const startUnmutedFromBeginning = () => {
      if (
        effectCancelled ||
        !isActiveRef.current ||
        document.hidden ||
        isMutedRef.current ||
        isPausedByUserRef.current ||
        playbackAttemptRef.current !== attemptId
      ) {
        return;
      }

      video.muted = false;
      video.volume = WELCOME_VIDEO_VOLUME;
      video
        .play()
        .then(() => {
          if (effectCancelled || playbackAttemptRef.current !== attemptId) return;
          isMutedRef.current = false;
          setIsMuted(false);
          setIsAutoplayBlocked(false);
          setIsPlaying(true);
        })
        .catch(() => {
          if (effectCancelled || playbackAttemptRef.current !== attemptId) return;
          // Autoplay with sound was blocked: keep silent video running cleanly and offer tap unlock
          video.muted = true;
          isMutedRef.current = true;
          setIsMuted(true);
          setIsAutoplayBlocked(true);
          video
            .play()
            .then(() => {
              if (!effectCancelled && playbackAttemptRef.current === attemptId) setIsPlaying(true);
            })
            .catch(() => {
              if (!effectCancelled && playbackAttemptRef.current === attemptId) setIsPlaying(false);
            });
          attachOneTimeGestureUnlock();
        });
    };

    startUnmutedFromBeginning();

    const handleVisibilityChange = () => {
      if (effectCancelled || playbackAttemptRef.current !== attemptId) return;
      if (document.hidden) {
        video.pause();
        setIsPlaying(false);
        return;
      }
      if (!isActiveRef.current || isPausedByUserRef.current) return;
      if (isMutedRef.current) {
        video.muted = true;
        video
          .play()
          .then(() => {
            if (!effectCancelled && playbackAttemptRef.current === attemptId) setIsPlaying(true);
          })
          .catch(() => {});
      } else {
        startUnmutedFromBeginning();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      effectCancelled = true;
      removeGestureListeners();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      video.pause();
      video.muted = true;
      try {
        video.currentTime = 0;
      } catch {
        // Ignore seek error during teardown
      }
      setIsPlaying(false);
    };
  }, [mediaRef, isActive, hasVideo, hasSeparateStepMusic, mediaKey]);

  const toggleMute = useCallback(() => {
    const video = mediaRef.current;
    if (!video || !shouldOwnAudio) return;

    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    setIsAutoplayBlocked(false);

    video.muted = nextMuted;
    if (!nextMuted) {
      video.volume = WELCOME_VIDEO_VOLUME;
      if (isPausedByUserRef.current) {
        isPausedByUserRef.current = false;
        setIsPausedByUser(false);
      }
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          video.muted = true;
          isMutedRef.current = true;
          setIsMuted(true);
          setIsAutoplayBlocked(true);
        });
    }
  }, [mediaRef, shouldOwnAudio]);

  const togglePlayPause = useCallback(() => {
    const video = mediaRef.current;
    if (!video || !isActive) return;

    if (!video.paused && !isPausedByUserRef.current) {
      isPausedByUserRef.current = true;
      setIsPausedByUser(true);
      video.pause();
      setIsPlaying(false);
    } else {
      isPausedByUserRef.current = false;
      setIsPausedByUser(false);
      if (!hasSeparateMusicRef.current && !isMutedRef.current) {
        video.muted = false;
        video.volume = WELCOME_VIDEO_VOLUME;
      } else {
        video.muted = true;
      }
      video
        .play()
        .then(() => {
          setIsPlaying(true);
          if (!isMutedRef.current) setIsAutoplayBlocked(false);
        })
        .catch(() => {
          if (!hasSeparateMusicRef.current) {
            video.muted = true;
            isMutedRef.current = true;
            setIsMuted(true);
            setIsAutoplayBlocked(true);
            video.play().catch(() => {});
          }
        });
    }
  }, [mediaRef, isActive]);

  const enableMusicFromGesture = useCallback(() => {
    const video = mediaRef.current;
    if (!video || !shouldOwnAudio) return;

    isMutedRef.current = false;
    isPausedByUserRef.current = false;
    setIsMuted(false);
    setIsPausedByUser(false);
    setIsAutoplayBlocked(false);

    video.muted = false;
    video.volume = WELCOME_VIDEO_VOLUME;
    video
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {
        video.muted = true;
        isMutedRef.current = true;
        setIsMuted(true);
        setIsAutoplayBlocked(true);
      });
  }, [mediaRef, shouldOwnAudio]);

  const status: WelcomeAudioStatus = isAutoplayBlocked
    ? 'blocked'
    : isPausedByUser
    ? 'paused'
    : isMuted
    ? 'muted'
    : isPlaying
    ? 'playing'
    : 'paused';

  return {
    isMuted,
    isPlaying,
    isAutoplayBlocked,
    status,
    toggleMute,
    togglePlayPause,
    enableMusicFromGesture,
  };
}
