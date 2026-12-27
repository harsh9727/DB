'use client';

import React from 'react';
import { m } from 'framer-motion';
import { Heart, Check } from 'lucide-react';
import { toSafeCssUrl } from '@/lib/media/mediaTypes';
import { PuzzlePieceData } from '../types/puzzle.types';

interface PuzzlePieceProps {
  piece: PuzzlePieceData;
  photoUrl: string;
  className?: string;
  isDragging?: boolean;
  isSelected?: boolean;
  isLocked?: boolean;
  showPlacedIndicator?: boolean;
  onPointerDown?: (e: React.PointerEvent) => void;
  onClick?: () => void;
}

/**
 * Memoized jigsaw tile component. Avoids per-frame Framer Motion layout thrashing during pointer drag.
 */
export const PuzzlePiece = React.memo(function PuzzlePiece({
  piece,
  photoUrl,
  className = '',
  isDragging = false,
  isSelected = false,
  isLocked = false,
  showPlacedIndicator = false,
  onPointerDown,
  onClick,
}: PuzzlePieceProps) {
  return (
    <div
      data-protected-media="true"
      draggable={false}
      onPointerDown={onPointerDown}
      onClick={onClick}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      style={{
        backgroundImage: `url("${toSafeCssUrl(photoUrl)}")`,
        backgroundSize: '300% 300%',
        backgroundPosition: `${piece.bgPositionX} ${piece.bgPositionY}`,
        backgroundRepeat: 'no-repeat',
        touchAction: isLocked ? 'auto' : 'none',
        transform: isDragging ? 'scale(1.08)' : isSelected ? 'scale(1.05)' : 'scale(1)',
        opacity: isDragging ? 0.95 : 1,
      }}
      className={`relative select-none overflow-hidden rounded-lg aspect-[4/3] transition-[transform,opacity,box-shadow] duration-200 will-change-transform ${
        isLocked
          ? 'border border-white/40 shadow-sm cursor-default pointer-events-none'
          : isSelected
          ? 'border-2 border-rose-400 ring-2 ring-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.6)] cursor-pointer'
          : 'border border-white/60 shadow-md hover:border-rose-300 hover:shadow-lg cursor-grab active:cursor-grabbing bg-white/20'
      } ${className}`}
    >
      {showPlacedIndicator && isLocked && (
        <m.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="absolute top-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500/85 text-white shadow-sm"
        >
          <Check className="h-2 w-2 stroke-[3]" />
        </m.div>
      )}

      {isSelected && !isLocked && (
        <div className="absolute bottom-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-champagne-gold text-burgundy-950 shadow-sm animate-pulse">
          <Heart className="h-2 w-2" fill="currentColor" />
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 border-t border-l border-white/30 rounded-lg" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-black/15" />
    </div>
  );
});
