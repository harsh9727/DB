'use client';

import React from 'react';
import { WoodenClip } from './WoodenClip';

interface FairyLightWireProps {
  wireId: number;
  index: number;
  isFirst: boolean;
  isLast: boolean;
}

/**
 * Continuous warm golden fairy-light wire segment, twinkling bulbs,
 * and wooden clothespin mounted above each Polaroid memory card.
 */
export const FairyLightWire = React.memo(function FairyLightWire({
  wireId,
  index,
  isFirst,
  isLast,
}: FairyLightWireProps) {
  const wireGradId = `fairyWireGrad-${wireId}`;

  return (
    <div className="pointer-events-none relative w-full h-11 sm:h-12 overflow-visible">
      {isFirst && (
        <div className="absolute top-2.5 -left-16 sm:-left-24 w-16 sm:w-24 h-5 pointer-events-none">
          <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="w-full h-full overflow-visible">
            <path
              d="M 0 5 Q 50 25, 100 15"
              fill="none"
              stroke={`url(#${wireGradId})`}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="absolute -inset-2 rounded-full bg-amber-400/35 blur-[4px]" />
            <div className="relative h-2 w-2 rounded-full bg-gradient-to-tr from-amber-300 via-amber-100 to-white shadow-[0_0_8px_#fde047]" />
          </div>
        </div>
      )}

      {isLast && (
        <div className="absolute top-2.5 -right-16 sm:-right-24 w-16 sm:w-24 h-5 pointer-events-none">
          <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="w-full h-full overflow-visible">
            <path
              d="M 0 15 Q 50 25, 100 5"
              fill="none"
              stroke={`url(#${wireGradId})`}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="absolute -inset-2 rounded-full bg-amber-400/35 blur-[4px]" />
            <div className="relative h-2 w-2 rounded-full bg-gradient-to-tr from-amber-300 via-amber-100 to-white shadow-[0_0_8px_#fde047]" />
          </div>
        </div>
      )}

      <svg
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={wireGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#b4834b" stopOpacity="0.75" />
            <stop offset="25%" stopColor="#d9a868" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#f5ca88" stopOpacity="1" />
            <stop offset="75%" stopColor="#d9a868" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#b4834b" stopOpacity="0.75" />
          </linearGradient>
        </defs>

        <path
          d="M 0 15 Q 25 32, 50 16 Q 75 32, 100 15"
          fill="none"
          stroke="rgba(251, 191, 36, 0.24)"
          strokeWidth="7"
          strokeLinecap="round"
        />

        <path
          d="M 0 15 Q 25 32, 50 16 Q 75 32, 100 15"
          fill="none"
          stroke={`url(#${wireGradId})`}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>

      {/* Left curve glowing bulb */}
      <div className="absolute left-[24%] top-[65%] -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <div
          style={
            {
              '--bulb-dur': `${2.2 + (index % 3) * 0.4}s`,
              '--bulb-delay': `${(index * 0.4) % 2}s`,
            } as React.CSSProperties
          }
          className="animate-fairy-bulb absolute -inset-3 rounded-full bg-amber-400/40 blur-[5px]"
        />
        <div className="relative h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-gradient-to-tr from-amber-300 via-amber-100 to-white shadow-[0_0_8px_rgba(253,224,71,0.95)]" />
      </div>

      {/* Center clip glowing bulb */}
      <div className="absolute left-[50%] top-[28%] -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30">
        <div
          style={
            {
              '--bulb-dur': `${2.5 + ((index + 1) % 3) * 0.35}s`,
              '--bulb-delay': `${(index * 0.5 + 0.3) % 2}s`,
            } as React.CSSProperties
          }
          className="animate-fairy-bulb absolute -inset-3 rounded-full bg-amber-400/45 blur-[5px]"
        />
        <div className="relative h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-gradient-to-tr from-amber-200 via-white to-amber-100 shadow-[0_0_8px_rgba(253,224,71,1)]" />
      </div>

      {/* Right curve glowing bulb */}
      <div className="absolute left-[76%] top-[65%] -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <div
          style={
            {
              '--bulb-dur': `${2.4 + ((index + 2) % 3) * 0.4}s`,
              '--bulb-delay': `${(index * 0.6 + 0.7) % 2}s`,
            } as React.CSSProperties
          }
          className="animate-fairy-bulb absolute -inset-3 rounded-full bg-amber-400/40 blur-[5px]"
        />
        <div className="relative h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-gradient-to-tr from-amber-300 via-amber-100 to-white shadow-[0_0_8px_rgba(253,224,71,0.95)]" />
      </div>

      {/* Wooden Clothespin clamped onto the wire */}
      <div className="absolute left-1/2 top-[34%] -translate-x-1/2 z-20 pointer-events-none">
        <WoodenClip size="md" />
      </div>
    </div>
  );
});
