'use client';

import React, { useId } from 'react';

export interface MediaWatermarkProps {
  label?: string;
  variant?: 'standard' | 'compact';
  clearBottomControls?: boolean;
  className?: string;
}

/**
 * Subtle, non-blocking diagonal repeating watermark overlay for personal photos and videos.
 * Uses a single inline SVG <pattern> so visual deterrence adds minimal DOM overhead
 * and never intercepts pointer events, video controls, or swipe gestures.
 */
export const MediaWatermark = React.memo(function MediaWatermark({
  label = 'Private Birthday Memories ❤️',
  variant = 'standard',
  clearBottomControls = false,
  className = '',
}: MediaWatermarkProps) {
  const rawId = useId();
  const patternId = `bm-wm-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const isCompact = variant === 'compact';
  const tileW = isCompact ? 148 : 210;
  const tileH = isCompact ? 82 : 112;
  const fontSize = isCompact ? 9 : 11.5;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 ${
        clearBottomControls ? 'bottom-11 sm:bottom-12' : 'bottom-0'
      } z-20 overflow-hidden select-none ${className}`}
    >
      <svg
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full opacity-[0.17]"
      >
        <defs>
          <pattern
            id={patternId}
            width={tileW}
            height={tileH}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-24)"
          >
            <text
              x="10"
              y={tileH * 0.48}
              fill="#fff8f0"
              stroke="rgba(27, 3, 7, 0.48)"
              strokeWidth="0.7"
              paintOrder="stroke fill"
              fontSize={fontSize}
              fontFamily="Georgia, serif"
              fontStyle="italic"
              letterSpacing="0.4"
            >
              {label}
            </text>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
});
