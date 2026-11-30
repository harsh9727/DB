'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MemoryItem, MEMORIES_DATA } from '@/lib/memories';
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
  const [selectedMemory, setSelectedMemory] = useState<MemoryItem | null>(null);
  const [isMuted, setIsMuted] = useState(memoriesAudio.getMuted());
  const [isGrabbing, setIsGrabbing] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // References for horizontal scrolling and drag interactions
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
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
    dragDistanceRef.current = 0;
    startXRef.current = e.clientX;
    scrollLeftStartRef.current = el.scrollLeft;
    setIsGrabbing(true);

    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // Graceful fallback
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    const dx = e.clientX - startXRef.current;
    dragDistanceRef.current = Math.abs(dx);
    el.scrollLeft = scrollLeftStartRef.current - dx;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsGrabbing(false);

    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Graceful fallback
    }
  };

  const handlePointerCancel = (e: React.PointerEvent) => {
    isDraggingRef.current = false;
    setIsGrabbing(false);

    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Graceful fallback
    }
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
    const currentIndex = MEMORIES_DATA.findIndex((m) => m.id === selectedMemory.id);
    if (currentIndex > 0) {
      setSelectedMemory(MEMORIES_DATA[currentIndex - 1]);
      memoriesAudio.playPageTurn();
    }
  };

  const handleNextMemory = () => {
    if (!selectedMemory) return;
    const currentIndex = MEMORIES_DATA.findIndex((m) => m.id === selectedMemory.id);
    if (currentIndex < MEMORIES_DATA.length - 1) {
      setSelectedMemory(MEMORIES_DATA[currentIndex + 1]);
      memoriesAudio.playPageTurn();
    }
  };

  const handleToggleMute = () => {
    const updated = memoriesAudio.toggleMute();
    setIsMuted(updated);
  };

  const hasPrev = selectedMemory ? selectedMemory.id > 1 : false;
  const hasNext = selectedMemory ? selectedMemory.id < MEMORIES_DATA.length : false;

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
      <header className="relative z-20 flex flex-col items-center pt-2 sm:pt-3 pb-1 px-4 text-center flex-shrink-0">
        {/* Chapter Pill Badge */}
        <div className="inline-flex items-center gap-1.5 rounded-full border border-champagne/30 bg-burgundy-deep/75 px-3.5 py-0.5 text-[10px] sm:text-[11px] font-medium text-champagne shadow-inner mb-1">
          <Sparkles className="h-2.5 w-2.5 text-champagne-gold animate-spin-slow" />
          <span>Chapter 5 • Memory Wall</span>
          <Heart className="h-2.5 w-2.5 text-rose-400 fill-current" />
        </div>

        {/* Main Heading */}
        <h1 className="font-playfair italic text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-cream-50 leading-tight text-glow">
          Memories With You ❤️
        </h1>

        {/* Subtitle */}
        <p className="font-sans text-xs sm:text-sm font-light text-rose-100/90 mt-0.5 max-w-md leading-relaxed">
          Every picture holds a little piece of my heart.
        </p>
      </header>

      {/* Main Single-Row Memory Wall Slider Area */}
      <main className="relative z-10 flex-1 w-full flex items-center justify-center min-h-0 overflow-hidden">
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
          className={`w-full h-full flex items-center overflow-x-auto overflow-y-hidden py-2 px-6 sm:px-12 md:px-16 scrollbar-none [&::-webkit-scrollbar]:hidden ${
            isGrabbing ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Continuous Single Horizontal Row of all 12 Polaroids */}
          <div className="relative flex flex-nowrap items-center min-w-max my-auto py-4">
            {MEMORIES_DATA.map((item, index) => (
              <HangingPolaroid
                key={item.id}
                memory={item}
                index={index}
                isSelected={selectedMemory?.id === item.id}
                onSelect={handleSelectMemory}
                isFirst={index === 0}
                isLast={index === MEMORIES_DATA.length - 1}
              />
            ))}
          </div>
        </div>
      </main>

      {/* Bottom Navigation Controls & Continue Button */}
      <footer className="relative z-20 w-full flex justify-center pb-2 pt-1 flex-shrink-0">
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
