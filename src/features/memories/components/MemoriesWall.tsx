'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSiteContent } from '@/hooks/useSiteContent';
import { useMemoriesGallery } from '../hooks/useMemoriesGallery';
import { HangingPolaroid } from './HangingPolaroid';
import { MemoriesNavigation } from './MemoriesNavigation';

const MemoryLightbox = dynamic(
  () => import('./MemoryLightbox').then((m) => m.MemoryLightbox),
  { ssr: false, loading: () => null }
);

interface MemoriesWallProps {
  onContinue: () => void;
  onBack?: () => void;
}

/**
 * STEP 05: Memories With You ❤️
 * Single Row Horizontal Scrolling Memory Wall
 *
 * Recreates the romantic room wall with ONE SINGLE continuous horizontal fairy-light
 * string holding all Polaroid photographs. Lazy-loads MemoryLightbox only upon selection.
 */
export function MemoriesWall({ onContinue }: MemoriesWallProps) {
  const { memories } = useSiteContent();
  const memoriesList = memories.items;

  const {
    scrollContainerRef,
    selectedMemory,
    isGrabbing,
    canScrollLeft,
    canScrollRight,
    hasPrev,
    hasNext,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
    handleSelectMemory,
    handleScrollLeft,
    handleScrollRight,
    handleCloseLightbox,
    handlePrevMemory,
    handleNextMemory,
  } = useMemoriesGallery(memoriesList);

  const [hasOpenedLightbox, setHasOpenedLightbox] = useState(false);

  useEffect(() => {
    if (selectedMemory && !hasOpenedLightbox) {
      setHasOpenedLightbox(true);
    }
  }, [selectedMemory, hasOpenedLightbox]);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden select-none bg-transparent">
      {/* Warm Ambient Fairy Light Glow Pool (Harmonized with Screen 1 romantic background) */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[98%] h-60 rounded-full bg-amber-400/15 blur-3xl" />
        <div className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-44 rounded-full bg-rose-500/15 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_65%,_rgba(27,3,7,0.45)_100%)]" />
      </div>

      {/* Top Header: Memories With You ❤️ */}
      <header
        style={{ paddingTop: 'max(3.6rem, calc(env(safe-area-inset-top) + 3.1rem))' }}
        className="relative z-20 flex flex-col items-center pb-0 px-4 text-center flex-shrink-0"
      >
        <h1 className="font-playfair italic text-[clamp(1.4rem,6vw,2.25rem)] font-bold tracking-tight text-cream-50 leading-tight text-glow">
          {memories.heading}
        </h1>
        <p className="font-sans text-xs sm:text-sm font-light text-rose-100/90 mt-0.5 max-w-md leading-relaxed">
          {memories.subtitle}
        </p>
      </header>

      {/* Main Single-Row Memory Wall Slider Area */}
      <main className="relative z-10 flex-1 w-full flex items-center justify-center min-h-0 overflow-hidden my-0 py-0">
        <button
          onClick={handleScrollLeft}
          aria-label="Scroll left to previous memories"
          className={`absolute left-2 sm:left-4 md:left-6 z-30 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-burgundy-950/80 hover:bg-rose-600/90 text-cream-50 shadow-[0_4px_18px_rgba(0,0,0,0.45)] hover:shadow-[0_6px_22px_rgba(244,63,94,0.5)] border border-rose-400/40 transition-all duration-300 hover:scale-108 active:scale-95 cursor-pointer backdrop-blur-md ${
            canScrollLeft ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-3 pointer-events-none'
          }`}
        >
          <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6 text-cream-50" />
        </button>

        <button
          onClick={handleScrollRight}
          aria-label="Scroll right to next memories"
          className={`absolute right-2 sm:right-4 md:right-6 z-30 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-burgundy-950/80 hover:bg-rose-600/90 text-cream-50 shadow-[0_4px_18px_rgba(0,0,0,0.45)] hover:shadow-[0_6px_22px_rgba(244,63,94,0.5)] border border-rose-400/40 transition-all duration-300 hover:scale-108 active:scale-95 cursor-pointer backdrop-blur-md ${
            canScrollRight ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-3 pointer-events-none'
          }`}
        >
          <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6 text-cream-50" />
        </button>

        <div
          ref={scrollContainerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          style={{ touchAction: 'pan-x' }}
          className={`w-full h-full flex items-center overflow-x-auto overflow-y-hidden py-1 px-4 sm:px-10 md:px-14 scrollbar-none [&::-webkit-scrollbar]:hidden ${
            isGrabbing ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <div className="relative flex flex-nowrap items-center min-w-max my-auto py-1">
            {memoriesList.map((item, index) => (
              <HangingPolaroid
                key={item.id}
                memory={item}
                index={index}
                isSelected={selectedMemory?.id === item.id}
                onSelect={handleSelectMemory}
                isFirst={index === 0}
                isLast={index === memoriesList.length - 1}
              />
            ))}
          </div>
        </div>
      </main>

      {/* Bottom Navigation Controls & Continue Button */}
      <footer
        style={{ paddingBottom: 'max(1rem, calc(env(safe-area-inset-bottom) + 0.75rem))' }}
        className="relative z-20 w-full flex justify-center pt-1 flex-shrink-0"
      >
        <MemoriesNavigation onContinue={onContinue} />
      </footer>

      {hasOpenedLightbox && (
        <MemoryLightbox
          memory={selectedMemory}
          onClose={handleCloseLightbox}
          onPrev={handlePrevMemory}
          onNext={handleNextMemory}
          hasPrev={hasPrev}
          hasNext={hasNext}
        />
      )}
    </div>
  );
}
