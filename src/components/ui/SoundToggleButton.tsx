'use client';

import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface SoundToggleButtonProps {
  isMuted: boolean;
  onToggle: () => void;
  ariaLabel?: string;
  variant?: 'floating' | 'inline';
}

/**
 * Reusable mute/unmute audio toggle used across interactive birthday steps.
 */
export function SoundToggleButton({
  isMuted,
  onToggle,
  ariaLabel,
  variant = 'floating',
}: SoundToggleButtonProps) {
  const button = (
    <button
      type="button"
      onClick={onToggle}
      aria-label={ariaLabel ?? (isMuted ? 'Unmute audio' : 'Mute audio')}
      className={`pointer-events-auto inline-flex items-center justify-center gap-1.5 rounded-full text-xs font-medium text-rose-200/90 glass-romantic hover:text-white hover:border-rose-400/40 transition-all cursor-pointer ${
        variant === 'inline'
          ? 'min-h-[42px] px-3.5 py-2'
          : 'min-h-[38px] sm:min-h-[40px] min-w-[38px] px-2.5 sm:px-3.5 py-1.5'
      }`}
    >
      {isMuted ? (
        <VolumeX className="h-3.5 w-3.5 text-rose-400" />
      ) : (
        <Volume2 className="h-3.5 w-3.5 text-champagne-gold" />
      )}
      <span className={variant === 'inline' ? 'text-[11px]' : 'hidden sm:inline text-[11px]'}>
        {isMuted ? 'Muted' : 'Sound'}
      </span>
    </button>
  );

  if (variant === 'inline') {
    return button;
  }

  return (
    <div
      style={{ paddingTop: 'max(0.65rem, env(safe-area-inset-top))' }}
      className="fixed right-2 sm:right-6 top-0 z-40"
    >
      {button}
    </div>
  );
}
