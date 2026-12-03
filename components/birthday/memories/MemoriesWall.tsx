'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { MemoryItem } from '@/lib/memories';
import { useSiteContent } from '../SiteContentContext';
import { HangingPolaroid } from './HangingPolaroid';
import { MemoryLightbox } from './MemoryLightbox';
import { MemoriesNavigation } from './MemoriesNavigation';
import { memoriesAudio } from '@/lib/memoriesAudio';
import { Heart, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';

interface MemoriesWallProps {
  onContinue: () => void;
  onBack?: () => void;
}

/**
 * STEP 05: Memories With You ❤️
 * Single Row Horizontal Scrolling Memory Wall
 * 
 * Recreates the romantic room wall with ONE SINGLE continuous horizontal fairy-light
 * string holding all Polaroid photographs. Supports mouse wheel scrolling, mouse click & drag,
 * mobile touch swipe, and romantic floating arrow controls.
 */
export function MemoriesWall({ onContinue, onBack }: MemoriesWallProps) {
  const { memories } = useSiteContent();
  const memoriesList = memories.items;
  const [selectedMemory, setSelectedMemory] = useState<MemoryItem | null>(null);
  const [isMuted, setIsMuted] = useState(memoriesAudio.getMuted());
  const [isGrabbing, setIsGrabbing] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // References for horizontal scrolling and drag interactions
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const hasCapturedPointerRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftStartRef = useRef(0);
  const dragDistanceRef = useRef(0);

  // Check scroll bounds to show/hide arrow buttons
  const checkScrollBounds = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 24);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 24);
  }, []);

  // Update bounds on mount, resize, and scroll
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    checkScrollBounds();
    el.addEventListener('scroll', checkScrollBounds, { passive: true });
    window.addEventListener('resize', checkScrollBounds);
    return () => {
      el.removeEventListener('scroll', checkScrollBounds);
      window.removeEventListener('resize', checkScrollBounds);
    };
  }, [checkScrollBounds]);

  // Translate vertical mouse wheel scrolling into horizontal scrolling
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        // Downward wheel (deltaY > 0) scrolls right; upward wheel (deltaY < 0) scrolls left
        el.scrollLeft += e.deltaY * 1.15;
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, []);

  // Mouse Click & Drag Handlers using Pointer Events
  const handlePointerDown = (e: React.PointerEvent) => {
    // Only primary mouse button or touch
    if (e.button !== 0) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    isDraggingRef.current = true;
    hasCapturedPointerRef.current = false;
    dragDistanceRef.current = 0;
    startXRef.current = e.clientX;
    scrollLeftStartRef.current = el.scrollLeft;
    setIsGrabbing(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    const dx = e.clientX - startXRef.current;
    dragDistanceRef.current = Math.abs(dx);

    // Only capture pointer once an intentional drag starts, so normal clicks reach child buttons/cards
    if (!hasCapturedPointerRef.current && dragDistanceRef.current > 6) {
      hasCapturedPointerRef.current = true;
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // Graceful fallback
      }
    }

    el.scrollLeft = scrollLeftStartRef.current - dx;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsGrabbing(false);

    if (hasCapturedPointerRef.current) {
      hasCapturedPointerRef.current = false;
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // Graceful fallback
      }
    }

    // Reset dragDistance after click event has had a chance to check it
    requestAnimationFrame(() => {
      dragDistanceRef.current = 0;
    });
  };

  const handlePointerCancel = (e: React.PointerEvent) => {
    isDraggingRef.current = false;
    setIsGrabbing(false);

    if (hasCapturedPointerRef.current) {
      hasCapturedPointerRef.current = false;
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // Graceful fallback
      }
    }

    requestAnimationFrame(() => {
      dragDistanceRef.current = 0;
    });
  };

  // Click on a photo: Only open lightbox if user did NOT drag
  const handleSelectMemory = (memory: MemoryItem) => {
    if (dragDistanceRef.current > 6) {
      // Accidental drag, do not trigger lightbox
      return;
    }
    setSelectedMemory(memory);
    memoriesAudio.playPageTurn();
  };

  // Arrow button scrolling (moves ~1.5 to 2 photographs per click)
  const handleScrollLeft = () => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollBy({ left: -360, behavior: 'smooth' });
  };

  const handleScrollRight = () => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollBy({ left: 360, behavior: 'smooth' });
  };

  const handleCloseLightbox = () => {
    setSelectedMemory(null);
  };

  const handlePrevMemory = () => {
    if (!selectedMemory) return;
    const currentIndex = memoriesList.findIndex((m) => m.id === selectedMemory.id);
    if (currentIndex > 0) {
      setSelectedMemory(memoriesList[currentIndex - 1]);
      memoriesAudio.playPageTurn();
    }
  };

  const handleNextMemory = () => {
    if (!selectedMemory) return;
    const currentIndex = memoriesList.findIndex((m) => m.id === selectedMemory.id);
    if (currentIndex < memoriesList.length - 1) {
      setSelectedMemory(memoriesList[currentIndex + 1]);
      memoriesAudio.playPageTurn();
    }
  };

  const handleToggleMute = () => {
    const updated = memoriesAudio.toggleMute();
    setIsMuted(updated);
  };

  const currentLightboxIndex = selectedMemory
    ? memoriesList.findIndex((m) => m.id === selectedMemory.id)
    : -1;
  const hasPrev = currentLightboxIndex > 0;
  const hasNext =
    currentLightboxIndex >= 0 && currentLightboxIndex < memoriesList.length - 1;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden select-none bg-transparent">
      {/* Warm Ambient Fairy Light Glow Pool (Harmonized with Screen 1 romantic background) */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {/* Soft golden light glow pool across the horizontal string */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[98%] h-60 rounded-full bg-amber-400/15 blur-3xl" />
        <div className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-44 rounded-full bg-rose-500/15 blur-3xl" />

        {/* Soft edge room vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_65%,_rgba(27,3,7,0.45)_100%)]" />
      </div>

      {/* Top Header: Memories With You ❤️ */}
      <header className="relative z-20 flex flex-col items-center pt-16 sm:pt-20 pb-0 px-4 text-center flex-shrink-0">
        {/* Main Heading */}
        <h1 className="font-playfair italic text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-cream-50 leading-tight text-glow">
          {memories.heading}
        </h1>

        {/* Subtitle */}
        <p className="font-sans text-xs sm:text-sm font-light text-rose-100/90 mt-0.5 max-w-md leading-relaxed">
          {memories.subtitle}
        </p>
      </header>

      {/* Main Single-Row Memory Wall Slider Area */}
      <main className="relative z-10 flex-1 w-full flex items-center justify-center min-h-0 overflow-hidden my-0 py-0">
        {/* Floating Left Arrow Button */}
        <button
          onClick={handleScrollLeft}
          aria-label="Scroll left to previous memories"
          className={`absolute left-2 sm:left-4 md:left-6 z-30 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-burgundy-950/80 hover:bg-rose-600/90 text-cream-50 shadow-[0_4px_18px_rgba(0,0,0,0.45)] hover:shadow-[0_6px_22px_rgba(244,63,94,0.5)] border border-rose-400/40 transition-all duration-300 hover:scale-108 active:scale-95 cursor-pointer backdrop-blur-md ${
            canScrollLeft ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-3 pointer-events-none'
          }`}
        >
          <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6 text-cream-50" />
        </button>

        {/* Floating Right Arrow Button */}
        <button
          onClick={handleScrollRight}
          aria-label="Scroll right to next memories"
          className={`absolute right-2 sm:right-4 md:right-6 z-30 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-burgundy-950/80 hover:bg-rose-600/90 text-cream-50 shadow-[0_4px_18px_rgba(0,0,0,0.45)] hover:shadow-[0_6px_22px_rgba(244,63,94,0.5)] border border-rose-400/40 transition-all duration-300 hover:scale-108 active:scale-95 cursor-pointer backdrop-blur-md ${
            canScrollRight ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-3 pointer-events-none'
          }`}
        >
          <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6 text-cream-50" />
        </button>

        {/* Horizontal Scroll Container */}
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
          {/* Continuous Single Horizontal Row of all Polaroids */}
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
      <footer className="relative z-20 w-full flex justify-center pb-6 sm:pb-9 pt-1 flex-shrink-0">
        <MemoriesNavigation
          onContinue={onContinue}
          onBack={onBack}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
        />
      </footer>

      {/* Centered Full-Screen Lightbox */}
      <MemoryLightbox
        memory={selectedMemory}
        onClose={handleCloseLightbox}
        onPrev={handlePrevMemory}
        onNext={handleNextMemory}
        hasPrev={hasPrev}
        hasNext={hasNext}
      />
    </div>
  );
}
