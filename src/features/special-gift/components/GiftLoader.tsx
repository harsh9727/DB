'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface GiftLoaderProps {
  message?: string;
  subMessage?: string;
}

/**
 * Romantic animated gift loader displayed while the 3D gift box chunk,
 * textures, and WebGL scene load.
 */
export function GiftLoader({
  message = 'Wrapping your special gift with love... 🎁',
  subMessage = 'Preparing the satin ribbon, sparkle & surprise just for you ❤️',
}: GiftLoaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      role="status"
      aria-live="polite"
      className="pointer-events-none flex h-[min(46dvh,320px)] w-[min(92vw,360px)] sm:h-[min(52dvh,410px)] sm:w-[min(86vw,490px)] lg:h-[460px] lg:w-[560px] flex-col items-center justify-center px-4 text-center select-none"
    >
      {/* Spinning dual-ring romantic halo + animated vector blush gift box */}
      <div className="relative mb-6 flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center">
        {/* Ambient glow */}
        <div className="absolute inset-0 rounded-full bg-rose-500/20 blur-xl animate-pulse" />

        {/* Outer rose spinner ring */}
        <div className="absolute inset-0 rounded-full border-2 border-rose-400/20 border-t-rose-400 border-r-rose-300/75 animate-spin" />

        {/* Inner counter-rotating champagne gold ring */}
        <div
          className="absolute inset-2.5 rounded-full border border-champagne/25 border-b-champagne-gold/90"
          style={{ animation: 'spin 2.4s linear infinite reverse' }}
        />

        {/* Floating Gift Box SVG */}
        <motion.div
          animate={{ y: [0, -5, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="relative flex h-16 w-16 sm:h-18 sm:w-18 items-center justify-center"
        >
          <svg
            viewBox="0 0 64 64"
            className="h-14 w-14 sm:h-16 sm:w-16 drop-shadow-[0_6px_14px_rgba(244,63,94,0.45)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Golden sparkle accent above bow */}
            <path
              d="M32 3 L33 6.2 L36.2 7.2 L33 8.2 L32 11.4 L31 8.2 L27.8 7.2 L31 6.2 Z"
              fill="#fef08a"
            />

            {/* Satin Ribbon Bow Loops */}
            <path
              d="M31 20 C24 11 15 13 18 20 C19.5 23.2 26 22.5 31 21 Z"
              fill="#f43f5e"
              stroke="#fda4af"
              strokeWidth="1.2"
            />
            <path
              d="M33 20 C40 11 49 13 46 20 C44.5 23.2 38 22.5 33 21 Z"
              fill="#f43f5e"
              stroke="#fda4af"
              strokeWidth="1.2"
            />
            <circle cx="32" cy="20.5" r="3" fill="#be123c" stroke="#fda4af" strokeWidth="1" />

            {/* Gift Box Lid */}
            <rect
              x="12"
              y="22"
              width="40"
              height="9.5"
              rx="2.5"
              fill="#f8cdd8"
              stroke="#fff1f4"
              strokeWidth="1"
            />

            {/* Gift Box Base */}
            <rect
              x="15"
              y="31.5"
              width="34"
              height="24.5"
              rx="2.5"
              fill="#f1b4c4"
              stroke="#ffe4e6"
              strokeWidth="1"
            />

            {/* Vertical Satin Ribbon */}
            <rect x="29" y="22" width="6" height="34" fill="#e11d48" />
            <rect x="30.2" y="22" width="1.6" height="34" fill="#fb7185" fillOpacity="0.6" />

            {/* Horizontal Lid Shadow Line */}
            <line
              x1="15"
              y1="32.2"
              x2="49"
              y2="32.2"
              stroke="#9f1239"
              strokeOpacity="0.25"
              strokeWidth="1.2"
            />
          </svg>
        </motion.div>
      </div>

      {/* Loading Message Text */}
      <div className="glass-romantic rounded-2xl px-6 py-3.5 max-w-sm shadow-xl border border-rose-300/25">
        <p className="font-playfair italic text-base sm:text-lg font-semibold text-cream-50 text-glow animate-pulse">
          {message}
        </p>
        {subMessage && (
          <p className="mt-1 text-xs sm:text-sm font-light text-rose-200/85">
            {subMessage}
          </p>
        )}
      </div>
    </motion.div>
  );
}
