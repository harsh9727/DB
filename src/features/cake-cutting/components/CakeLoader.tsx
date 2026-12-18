'use client';

import React from 'react';
import { StepSceneLoader } from '@/components/ui/StepSceneLoader';

interface CakeLoaderProps {
  message?: string;
  subMessage?: string;
}

/**
 * Romantic animated cupcake loader displayed while the 3D cupcake scene and textures load.
 */
export function CakeLoader({
  message = 'Baking your birthday cupcake with love... ✨',
  subMessage = 'Preparing the frosting, strawberry & sparkler just for you ❤️',
}: CakeLoaderProps) {
  return (
    <StepSceneLoader
      message={message}
      subMessage={subMessage}
      icon={
        <svg
          viewBox="0 0 64 64"
          className="h-14 w-14 sm:h-16 sm:w-16 drop-shadow-[0_6px_14px_rgba(244,63,94,0.45)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <line x1="32" y1="15" x2="32" y2="5" stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="32" cy="5" r="2.6" fill="#fbbf24" />
          <path
            d="M32 0.5 L33.1 3.9 L36.5 5 L33.1 6.1 L32 9.5 L30.9 6.1 L27.5 5 L30.9 3.9 Z"
            fill="#fef08a"
          />
          <path
            d="M32 13 C35.5 13 37.5 16 36.2 19.5 C35.1 22.3 33.4 23.8 32 24 C30.6 23.8 28.9 22.3 27.8 19.5 C26.5 16 28.5 13 32 13 Z"
            fill="#e11d48"
          />
          <path d="M29 14 Q32 12 35 14" stroke="#4ade80" strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M17 34 C15 28 21 24 27 24.5 C29 21 35 21 37 24.5 C43 24 49 28 47 34 C49 36.5 47 40 42 40 L22 40 C17 40 15 36.5 17 34 Z"
            fill="#fda4af"
          />
          <path d="M19 33.5 Q32 30 45 33.5" stroke="#fecdd3" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M23 28 Q32 25.5 41 28" stroke="#ffe4e6" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M20 40 L44 40 L40.5 55.5 C40.2 57 38.9 58 37.4 58 L26.6 58 C25.1 58 23.8 57 23.5 55.5 Z"
            fill="#fde68a"
          />
          <line x1="25.5" y1="40.5" x2="27" y2="57.5" stroke="#f59e0b" strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1="32" y1="40.5" x2="32" y2="57.5" stroke="#f59e0b" strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1="38.5" y1="40.5" x2="37" y2="57.5" stroke="#f59e0b" strokeOpacity="0.45" strokeWidth="1.2" />
        </svg>
      }
    />
  );
}
