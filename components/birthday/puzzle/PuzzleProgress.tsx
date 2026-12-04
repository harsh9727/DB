'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Heart, RotateCcw, Eye } from 'lucide-react';

interface PuzzleProgressProps {
  completedCount: number;
  totalPieces: number;
  onRestart: () => void;
  onTogglePeek?: () => void;
  isPeeking?: boolean;
}

export function PuzzleProgress({
  completedCount,
  totalPieces,
  onRestart,
  onTogglePeek,
  isPeeking = false,
}: PuzzleProgressProps) {
  const percentage = Math.round((completedCount / totalPieces) * 100);

  return (
    <div className="flex flex-col items-center gap-1.5 sm:gap-2 max-w-full">
      {/* Progress pill badge */}
      <div className="flex items-center gap-2 sm:gap-3 rounded-full px-3.5 sm:px-5 py-1.5 sm:py-2 glass-romantic border border-rose-400/30 shadow-lg max-w-full">
        <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0 text-rose-400 animate-heart-pulse" fill="currentColor" />
        <span className="text-[11px] sm:text-sm font-semibold tracking-wide text-rose-100 whitespace-nowrap">
          {completedCount} / {totalPieces} Pieces Completed
        </span>

        {/* Mini progress bar */}
        <div className="h-2 w-16 sm:w-24 overflow-hidden rounded-full bg-burgundy-950/70 border border-rose-400/30 flex-shrink-0">
          <motion.div
            initial={false}
            animate={{ width: `${percentage}%` }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="h-full bg-gradient-to-r from-rose-500 via-pink-400 to-champagne-gold rounded-full"
          />
        </div>
      </div>

      {/* Control buttons: Peek Hint & Restart */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
        {onTogglePeek && (
          <button
            onClick={onTogglePeek}
            className="inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-1.5 rounded-full px-3.5 sm:px-4 py-1.5 text-xs font-medium text-rose-200/90 glass-romantic hover:text-white hover:border-rose-400/50 transition-all cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5 text-champagne-gold" />
            <span>{isPeeking ? 'Hide Original' : 'Peek Memory'}</span>
          </button>
        )}

        <button
          onClick={onRestart}
          className="inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-1.5 rounded-full px-3.5 sm:px-4 py-1.5 text-xs font-medium text-rose-200/90 glass-romantic hover:text-white hover:border-rose-400/50 transition-all cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5 text-rose-400" />
          <span>Restart Puzzle</span>
        </button>
      </div>
    </div>
  );
}
