'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Maximize2, Play, Film, Music, Heart } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { resolveSafeMediaUrl } from '@/lib/media/mediaTypes';
import type { MemoryItem } from '../constants/memoriesData';
import { FairyLightWire } from './FairyLightWire';

interface HangingPolaroidProps {
  memory: MemoryItem;
  index: number;
  isSelected?: boolean;
  onSelect: (memory: MemoryItem) => void;
  isFirst?: boolean;
  isLast?: boolean;
}

/**
 * Hanging Polaroid photograph clamped with a wooden clothespin onto the single continuous fairy-light string.
 * Uses GPU-composited CSS animations, IntersectionObserver-gated video playback, and safe image error fallbacks.
 */
export const HangingPolaroid = React.memo(function HangingPolaroid({
  memory,
  index,
  isSelected = false,
  onSelect,
  isFirst = false,
  isLast = false,
}: HangingPolaroidProps) {
  const reducedMotion = useReducedMotion();
  const [mediaError, setMediaError] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const baseTilt = memory.rotation || 0;
  const safeVideo = resolveSafeMediaUrl(memory.video, '');
  const safeImage = resolveSafeMediaUrl(memory.image, '');
  const safeMusic = resolveSafeMediaUrl(memory.music, '');
  const isVideo = memory.mediaType === 'video' && Boolean(safeVideo);
  const hasPhotoMusic = !isVideo && Boolean(safeMusic);

  // Only play offscreen memory videos when visible in viewport and reduced motion is off
  useEffect(() => {
    const videoEl = videoRef.current;
    const cardEl = cardRef.current;
    if (!isVideo || !videoEl || !cardEl) return;

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      videoEl.pause();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          videoEl.play().catch(() => {});
        } else {
          videoEl.pause();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(cardEl);
    return () => observer.disconnect();
  }, [isVideo, reducedMotion]);

  return (
    <div
      ref={cardRef}
      className="relative flex flex-col items-center flex-shrink-0 select-none w-[198px] min-[375px]:w-[215px] sm:w-[245px] md:w-[270px] lg:w-[290px] mx-1.5 sm:mx-2.5 md:mx-3.5"
    >
      <FairyLightWire
        wireId={memory.id}
        index={index}
        isFirst={isFirst}
        isLast={isLast}
      />

      {/* --- Hanging Polaroid Card below the wooden clip (GPU sway + hover) --- */}
      <div
        onClick={() => onSelect(memory)}
        style={
          {
            '--polaroid-tilt': `${baseTilt}deg`,
            '--sway-dur': `${4.8 + (index % 4) * 0.5}s`,
          } as React.CSSProperties
        }
        className={`animate-polaroid-sway relative z-10 hover:z-50 hover:scale-[1.05] active:scale-[0.98] w-full rounded-xl bg-[#fefcf9] p-2 sm:p-2.5 pb-3 sm:pb-3.5 transition-all duration-200 cursor-pointer ${
          isSelected
            ? 'ring-2 ring-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.75)]'
            : 'shadow-[0_12px_24px_rgba(0,0,0,0.22),0_2px_6px_rgba(0,0,0,0.12)] hover:shadow-[0_18px_34px_rgba(0,0,0,0.32),0_0_16px_rgba(253,224,71,0.45)]'
        } border border-white/95 -mt-2 group`}
      >
        <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-neutral-900 shadow-inner">
          {mediaError || (!isVideo && !safeImage) ? (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-burgundy-900 to-rose-950">
              <Heart className="h-8 w-8 text-rose-400/80" fill="currentColor" />
            </div>
          ) : isVideo ? (
            <video
              ref={videoRef}
              src={safeVideo}
              poster={safeImage || undefined}
              muted
              loop
              playsInline
              preload="metadata"
              onError={() => setMediaError(true)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none select-none"
            />
          ) : (
            <Image
              src={safeImage}
              alt={memory.title}
              fill
              loading={index < 4 ? 'eager' : 'lazy'}
              decoding="async"
              sizes="(max-width: 640px) 180px, (max-width: 1024px) 220px, 260px"
              onError={() => setMediaError(true)}
              className="object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none select-none"
              draggable={false}
            />
          )}

          <div className="hidden sm:flex absolute inset-0 z-20 sm:bg-black/25 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 items-center justify-center">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(memory);
              }}
              aria-label={`View memory: ${memory.title}`}
              className="relative z-30 h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-white/95 hover:bg-white flex items-center justify-center shadow-lg sm:transform sm:scale-90 sm:group-hover:scale-100 hover:scale-110 transition-all cursor-pointer"
            >
              {isVideo ? (
                <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-600 fill-rose-600 ml-0.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-600" />
              )}
            </button>
          </div>

          {isVideo && (
            <div className="pointer-events-none absolute top-1.5 right-1.5 z-10 inline-flex items-center gap-1 rounded-full bg-rose-600/85 px-1.5 py-0.5 text-[9px] font-semibold text-white shadow">
              <Film className="h-2.5 w-2.5" />
              <span>Video</span>
            </div>
          )}

          {hasPhotoMusic && (
            <div className="pointer-events-none absolute top-1.5 right-1.5 z-10 inline-flex items-center gap-1 rounded-full bg-amber-600/85 px-1.5 py-0.5 text-[9px] font-semibold text-white shadow">
              <Music className="h-2.5 w-2.5" />
              <span>Music</span>
            </div>
          )}
        </div>

        <div className="mt-2 text-center px-1">
          <p className="font-playfair italic text-[12px] sm:text-[13px] md:text-[14px] font-bold text-neutral-800 truncate leading-snug">
            {memory.caption}
          </p>
          <div className="mt-1 flex items-center justify-center gap-1.5 text-[10px] sm:text-[11px] md:text-[11.5px] font-sans text-rose-700 font-semibold">
            <span>{memory.date}</span>
          </div>
        </div>
      </div>
    </div>
  );
});
