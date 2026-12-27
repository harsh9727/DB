'use client';

import React from 'react';
import { Shield } from 'lucide-react';
import { useContentProtection } from './ContentProtectionProvider';
import { MediaWatermark } from './MediaWatermark';

export interface ProtectedMediaFrameProps {
  children: React.ReactNode;
  watermark?: boolean;
  watermarkLabel?: string;
  watermarkVariant?: 'standard' | 'compact';
  clearBottomControls?: boolean;
  blurOnHidden?: boolean;
  fit?: 'fill' | 'intrinsic';
  className?: string;
}

/**
 * Reusable media security container:
 * - Blocks accidental drag-saving and right-click context menu saving on media
 * - Embeds subtle, non-intrusive repeating watermark over protected visuals
 * - Optionally obscures media when browser tab becomes hidden (if privacy shield is active)
 */
export function ProtectedMediaFrame({
  children,
  watermark = true,
  watermarkLabel = 'Private Birthday Memories ❤️',
  watermarkVariant = 'standard',
  clearBottomControls = false,
  blurOnHidden = true,
  fit = 'fill',
  className = '',
}: ProtectedMediaFrameProps) {
  const { shouldObscureMedia } = useContentProtection();
  const isObscured = blurOnHidden && shouldObscureMedia;
  const innerLayoutClass =
    fit === 'intrinsic'
      ? 'relative inline-flex max-w-full items-center justify-center'
      : 'relative h-full w-full';

  return (
    <div
      data-protected-media="true"
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className={`protected-media relative select-none ${
        fit === 'intrinsic' ? 'inline-flex max-w-full items-center justify-center' : ''
      } ${className}`}
    >
      <div
        className={`${innerLayoutClass} transition-[filter] duration-150 ${
          isObscured ? 'blur-2xl brightness-50' : ''
        }`}
      >
        {children}
        {watermark && (
          <MediaWatermark
            label={watermarkLabel}
            variant={watermarkVariant}
            clearBottomControls={clearBottomControls}
          />
        )}
      </div>

      {isObscured && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-burgundy-950/60 backdrop-blur-md"
        >
          <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/30 bg-burgundy-950/85 px-3 py-1 text-[11px] font-medium text-rose-100 shadow-lg">
            <Shield className="h-3.5 w-3.5 text-champagne-gold" />
            <span>Private View Paused</span>
          </div>
        </div>
      )}
    </div>
  );
}
