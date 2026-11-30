'use client';

import React from 'react';
import { motion } from 'framer-motion';

export interface FairyLightStringProps {
  className?: string;
  sagY?: number; // How much the garland dips in the center
  startY?: number; // Y position at the ends
  bulbCount?: number;
  highlightBulbAt?: number;
}

/**
 * Exact Catenary / Quadratic Curve formula for the string garland wire:
 * At any horizontal percentage x in [0, 100]:
 * y(x) = startY + 4 * sag * (x/100) * (1 - x/100)
 */
export function getGarlandCurveY(xPercent: number, startY: number = 10, sag: number = 26): number {
  const t = Math.max(0, Math.min(100, xPercent)) / 100;
  return startY + sag * 4 * t * (1 - t);
}

/**
 * Realistic Draped Fairy Light String with Glowing Warm Amber LED Bulbs
 * Faithfully mirrors the glowing fairy lights in the user's reference photograph.
 */
export function FairyLightString({
  className = '',
  sagY = 26,
  startY = 10,
  bulbCount = 18,
  highlightBulbAt,
}: FairyLightStringProps) {
  // Generate bulbs distributed along the quadratic curve
  const bulbs = Array.from({ length: bulbCount }).map((_, i) => {
    const x = 3 + (i / (bulbCount - 1)) * 94;
    const y = getGarlandCurveY(x, startY, sagY);
    const delay = (i * 0.31) % 3;
    const isNearbyHighlight =
      highlightBulbAt !== undefined && Math.abs(x - highlightBulbAt) < 7;

    return { x, y, delay, isNearbyHighlight };
  });

  const controlY = startY + 2 * sagY;

  return (
    <div className={`pointer-events-none relative w-full overflow-visible select-none ${className}`}>
      {/* SVG String Wire */}
      <svg
        viewBox="0 0 100 80"
        preserveAspectRatio="none"
        className="w-full h-16 sm:h-20 overflow-visible"
      >
        <defs>
          {/* Natural golden-brown twine gradient */}
          <linearGradient id="fairyWireGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#b4834b" stopOpacity="0.45" />
            <stop offset="20%" stopColor="#d9a868" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#f5ca88" stopOpacity="0.9" />
            <stop offset="80%" stopColor="#d9a868" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#b4834b" stopOpacity="0.45" />
          </linearGradient>

          {/* Soft shadow cast by string onto warm wall */}
          <filter id="fairyWireShadow" x="-5%" y="-10%" width="110%" height="130%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#784e24" floodOpacity="0.25" />
          </filter>
        </defs>

        {/* Ambient Warm Golden Glow Pool Behind String on the wall */}
        <path
          d={`M 0 ${startY} Q 50 ${controlY} 100 ${startY}`}
          fill="none"
          stroke="rgba(251, 191, 36, 0.22)"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Draped Twine Wire */}
        <path
          d={`M 0 ${startY} Q 50 ${controlY} 100 ${startY}`}
          fill="none"
          stroke="url(#fairyWireGrad)"
          strokeWidth="0.85"
          strokeLinecap="round"
          filter="url(#fairyWireShadow)"
        />
      </svg>

      {/* Glowing Fairy Light Bulbs positioned along curve */}
      {bulbs.map((bulb, idx) => (
        <div
          key={idx}
          className="absolute transform -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${bulb.x}%`,
            top: `${(bulb.y / 80) * 100}%`,
          }}
        >
          {/* Broad Warm Amber Radial Glow on Wall */}
          <motion.div
            animate={{
              scale: bulb.isNearbyHighlight ? [1.2, 1.5, 1.25] : [0.92, 1.25, 0.95],
              opacity: bulb.isNearbyHighlight ? [0.85, 1, 0.9] : [0.65, 0.95, 0.7],
            }}
            transition={{
              repeat: Infinity,
              duration: 2.2 + (idx % 4) * 0.4,
              delay: bulb.delay,
              ease: 'easeInOut',
            }}
            className="absolute -inset-3 sm:-inset-4 rounded-full bg-amber-400/40 blur-[6px] sm:blur-[8px]"
          />

          {/* Intense Golden Corona Bloom */}
          <div className="absolute -inset-1.5 rounded-full bg-amber-300/75 blur-[2.5px]" />

          {/* Micro Glass LED Bead */}
          <div className="relative h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-gradient-to-tr from-amber-300 via-amber-100 to-white shadow-[0_0_10px_rgba(253,224,71,0.95),0_0_3px_#ffffff]" />
        </div>
      ))}
    </div>
  );
}
