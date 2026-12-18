'use client';

import React from 'react';
import { m } from 'framer-motion';

interface StepSceneLoaderProps {
  icon: React.ReactNode;
  message: string;
  subMessage?: string;
  containerClassName?: string;
}

/**
 * Shared animated dual-ring romantic loader displayed while heavy 3D/WebGL scenes initialize.
 */
export function StepSceneLoader({
  icon,
  message,
  subMessage,
  containerClassName = 'pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center select-none',
}: StepSceneLoaderProps) {
  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      role="status"
      aria-live="polite"
      className={containerClassName}
    >
      <div className="relative mb-6 flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-rose-500/20 blur-xl animate-pulse" />
        <div className="absolute inset-0 rounded-full border-2 border-rose-400/20 border-t-rose-400 border-r-rose-300/75 animate-spin" />
        <div
          className="absolute inset-2.5 rounded-full border border-champagne/25 border-b-champagne-gold/90"
          style={{ animation: 'spin 2.4s linear infinite reverse' }}
        />
        <m.div
          animate={{ y: [0, -4, 0], scale: [1, 1.04, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="relative flex h-16 w-16 sm:h-18 sm:w-18 items-center justify-center"
        >
          {icon}
        </m.div>
      </div>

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
    </m.div>
  );
}
