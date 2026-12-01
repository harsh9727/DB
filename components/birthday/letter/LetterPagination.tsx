'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface LetterPaginationProps {
  currentPage: number;
  totalPages: number;
  highlightNext?: boolean;
  onPrevPage: () => void;
  onNextPage: () => void;
  onSelectPage: (pageIndex: number) => void;
}

/**
 * Vintage parchment-styled pagination bar inside the letter card.
 * Automatically appears only when letter content spans more than one page.
 */
export function LetterPagination({
  currentPage,
  totalPages,
  highlightNext = false,
  onPrevPage,
  onNextPage,
  onSelectPage,
}: LetterPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const hasPrev = currentPage > 0;
  const hasNext = currentPage < totalPages - 1;

  return (
    <div className="relative z-20 flex items-center justify-center gap-2 sm:gap-3 pt-2 flex-shrink-0 select-none">
      {/* Previous Page */}
      <button
        type="button"
        onClick={onPrevPage}
        disabled={!hasPrev}
        aria-label="Previous letter page"
        className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border transition-all ${
          hasPrev
            ? 'border-[#b99b7d]/70 bg-[#f6ecd9]/85 text-[#4d3223] hover:bg-[#efe0c6] hover:scale-105 cursor-pointer shadow-xs'
            : 'border-[#d8c7b2]/45 bg-[#f6ecd9]/35 text-[#a8927a]/60 cursor-default'
        }`}
      >
        <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      </button>

      {/* Dots + Page Indicator */}
      <div className="flex items-center gap-2 rounded-full border border-[#c7ad8f]/60 bg-[#f6ecd9]/80 px-3 py-1 shadow-xs">
        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalPages }).map((_, idx) => {
            const isActive = idx === currentPage;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectPage(idx)}
                aria-label={`Go to page ${idx + 1}`}
                className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'w-4 sm:w-5 bg-[#8f333e]'
                    : 'w-1.5 sm:w-2 bg-[#b79a7d]/60 hover:bg-[#8f333e]/60'
                }`}
              />
            );
          })}
        </div>

        <span className="text-[10.5px] sm:text-[11px] font-serif italic text-[#5c3c2c] font-medium pl-0.5">
          Page {currentPage + 1} of {totalPages}
        </span>
      </div>

      {/* Next Page */}
      <button
        type="button"
        onClick={onNextPage}
        disabled={!hasNext}
        aria-label="Next letter page"
        className={`flex h-7 sm:h-8 items-center justify-center gap-1 rounded-full border transition-all ${
          hasNext
            ? highlightNext
              ? 'px-2.5 sm:px-3 border-[#9f3843]/60 bg-[#9f3843] text-[#fff8f1] shadow-md animate-pulse hover:scale-105 cursor-pointer'
              : 'w-7 sm:w-8 border-[#b99b7d]/70 bg-[#f6ecd9]/85 text-[#4d3223] hover:bg-[#efe0c6] hover:scale-105 cursor-pointer shadow-xs'
            : 'w-7 sm:w-8 border-[#d8c7b2]/45 bg-[#f6ecd9]/35 text-[#a8927a]/60 cursor-default'
        }`}
      >
        {hasNext && highlightNext && (
          <span className="text-[10px] sm:text-[11px] font-medium pr-0.5">Next</span>
        )}
        <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      </button>
    </div>
  );
}
