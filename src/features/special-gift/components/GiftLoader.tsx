'use client';

import React from 'react';
import { StepSceneLoader } from '@/components/ui/StepSceneLoader';

interface GiftLoaderProps {
  message?: string;
  subMessage?: string;
}

/**
 * Romantic animated gift loader displayed while the 3D gift box scene loads.
 */
export function GiftLoader({
  message = 'Wrapping your special gift with love... 🎁',
  subMessage = 'Preparing the satin ribbon, sparkle & surprise just for you ❤️',
}: GiftLoaderProps) {
  return (
    <StepSceneLoader
      message={message}
      subMessage={subMessage}
      containerClassName="pointer-events-none flex h-[min(46dvh,320px)] w-[min(92vw,360px)] sm:h-[min(52dvh,410px)] sm:w-[min(86vw,490px)] lg:h-[460px] lg:w-[560px] flex-col items-center justify-center px-4 text-center select-none"
      icon={
        <svg
          viewBox="0 0 64 64"
          className="h-14 w-14 sm:h-16 sm:w-16 drop-shadow-[0_6px_14px_rgba(244,63,94,0.45)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M32 3 L33 6.2 L36.2 7.2 L33 8.2 L32 11.4 L31 8.2 L27.8 7.2 L31 6.2 Z"
            fill="#fef08a"
          />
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
          <rect x="29" y="22" width="6" height="34" fill="#e11d48" />
          <rect x="30.2" y="22" width="1.6" height="34" fill="#fb7185" fillOpacity="0.6" />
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
      }
    />
  );
}
