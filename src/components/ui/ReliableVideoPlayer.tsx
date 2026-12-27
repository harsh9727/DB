'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, RotateCcw } from 'lucide-react';
import {
  derivePosterUrl,
  getVideoMimeType,
  resolveSafeMediaUrl,
} from '@/lib/media/mediaTypes';
import {
  registerActiveVideo,
  unregisterActiveVideo,
} from '@/lib/media/videoRegistry';

export interface ReliableVideoPlayerProps {
  src: string;
  poster?: string;
  ariaLabel?: string;
  controls?: boolean;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  preload?: 'none' | 'metadata' | 'auto';
  isActive?: boolean;
  lazy?: boolean;
  objectFit?: 'contain' | 'cover';
  className?: string;
  onLoadedData?: () => void;
  onError?: () => void;
  onPlayStateChange?: (isPlaying: boolean) => void;
}

function describeMediaError(videoEl: HTMLVideoElement | null): string {
  const code = videoEl?.error?.code;
  switch (code) {
    case 1:
      return 'Video playback was interrupted. Tap Retry to load again.';
    case 2:
      return 'Network hiccup while loading the video. Tap Retry to try again.';
    case 3:
      return 'This video could not be decoded cleanly by the browser.';
    case 4:
      return 'This video format is unavailable or unsupported on this device.';
    default:
      return 'Unable to play this video right now.';
  }
}

/**
 * Reusable, responsive HTML5 video player built for cross-device compatibility:
 * - Defaults to `preload="none"` + WebP/image poster so inactive videos never waste bandwidth
 * - Explicit MIME `<source>` (`video/mp4`, etc.) with `playsInline`
 * - Enforces single-video playback via `videoRegistry`
 * - Pauses on inactive steps / hidden browser tab and releases buffers on unmount
 * - Exposes buffering indicator, error fallback message, and Retry action
 */
export function ReliableVideoPlayer({
  src,
  poster,
  ariaLabel = 'Video player',
  controls = true,
  autoPlay = false,
  muted = false,
  loop = false,
  preload = 'none',
  isActive = true,
  lazy = false,
  objectFit = 'contain',
  className = '',
  onLoadedData,
  onError,
  onPlayStateChange,
}: ReliableVideoPlayerProps) {
  const safeSrc = resolveSafeMediaUrl(src, '');
  const resolvedPoster =
    resolveSafeMediaUrl(poster, '') ||
    (safeSrc ? resolveSafeMediaUrl(derivePosterUrl(safeSrc), '') : '');

  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [retryCount, setRetryCount] = useState(0);
  const [hasEnteredView, setHasEnteredView] = useState(!lazy);
  const [isBuffering, setIsBuffering] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mimeType = safeSrc ? getVideoMimeType(safeSrc) : 'video/mp4';

  // Reset error & buffering state when video source changes
  useEffect(() => {
    setErrorMessage(null);
    setIsBuffering(false);
  }, [safeSrc]);

  // Optional viewport lazy attachment via IntersectionObserver
  useEffect(() => {
    if (!lazy || hasEnteredView) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEnteredView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEnteredView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [lazy, hasEnteredView]);

  // Pause automatically when step/lightbox becomes inactive or tab is hidden
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (!isActive || document.hidden) {
      if (!videoEl.paused) {
        videoEl.pause();
      }
      return;
    }

    const handleVisibilityChange = () => {
      if (document.hidden && !videoEl.paused) {
        videoEl.pause();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isActive]);

  // Clean up media buffers & active registry on unmount
  useEffect(() => {
    const videoEl = videoRef.current;
    return () => {
      if (videoEl) {
        unregisterActiveVideo(videoEl);
        try {
          videoEl.pause();
          videoEl.removeAttribute('src');
          videoEl.load();
        } catch {
          // Ignore teardown errors
        }
      }
    };
  }, [safeSrc, retryCount]);

  // Check browser container/MIME support once element attaches source
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !safeSrc || !hasEnteredView) return;

    const support = videoEl.canPlayType(mimeType);
    if (support === '') {
      setErrorMessage('This browser cannot play the requested video format.');
      onError?.();
    }
  }, [safeSrc, mimeType, hasEnteredView, onError]);

  const handlePlay = useCallback(() => {
    const videoEl = videoRef.current;
    if (videoEl) {
      registerActiveVideo(videoEl);
    }
    setIsBuffering(false);
    onPlayStateChange?.(true);
  }, [onPlayStateChange]);

  const handlePauseOrEnd = useCallback(() => {
    const videoEl = videoRef.current;
    if (videoEl) {
      unregisterActiveVideo(videoEl);
    }
    setIsBuffering(false);
    onPlayStateChange?.(false);
  }, [onPlayStateChange]);

  const handleError = useCallback(() => {
    setIsBuffering(false);
    setErrorMessage(describeMediaError(videoRef.current));
    onError?.();
  }, [onError]);

  const handleRetry = useCallback(() => {
    setErrorMessage(null);
    setHasEnteredView(true);
    setIsBuffering(true);
    setRetryCount((prev) => prev + 1);
  }, []);

  if (!safeSrc) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center bg-burgundy-950/90 p-4 text-center text-xs text-rose-200/80 ${className}`}
      >
        No compatible video source provided.
      </div>
    );
  }

  const fitClass = objectFit === 'cover' ? 'object-cover' : 'object-contain';

  return (
    <div
      ref={containerRef}
      data-protected-media="true"
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className={`protected-media relative h-full w-full overflow-hidden bg-neutral-950 ${className}`}
    >
      {errorMessage ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-burgundy-950 via-burgundy-900 to-rose-950 p-5 text-center">
          <AlertCircle className="h-8 w-8 text-rose-400" />
          <p className="max-w-xs text-xs sm:text-sm text-rose-100/90 leading-relaxed">
            {errorMessage}
          </p>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/40 bg-rose-600/85 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Retry Video</span>
          </button>
        </div>
      ) : (
        <>
          <video
            key={`${safeSrc}-${retryCount}`}
            ref={videoRef}
            poster={resolvedPoster || undefined}
            controls={controls}
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            autoPlay={autoPlay && isActive}
            muted={muted}
            loop={loop}
            playsInline
            preload={autoPlay ? 'auto' : preload}
            aria-label={ariaLabel}
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
            onLoadStart={() => setIsBuffering(true)}
            onWaiting={() => setIsBuffering(true)}
            onCanPlay={() => setIsBuffering(false)}
            onLoadedData={() => {
              setIsBuffering(false);
              onLoadedData?.();
            }}
            onPlay={handlePlay}
            onPlaying={handlePlay}
            onPause={handlePauseOrEnd}
            onEnded={handlePauseOrEnd}
            onError={handleError}
            className={`h-full w-full ${fitClass}`}
          >
            {hasEnteredView && (
              <source src={safeSrc} type={mimeType} />
            )}
          </video>

          {isBuffering && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/25">
              <div className="flex items-center gap-2 rounded-full bg-burgundy-950/85 px-3.5 py-1.5 text-xs text-rose-100 border border-rose-300/25 shadow">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-rose-400" />
                <span>Loading video...</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
