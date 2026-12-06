'use client';

import type React from 'react';
import { useState, useRef, useEffect, useCallback } from 'react';
import type { MemoryItem } from '../constants/memoriesData';
import { memoriesAudio } from '../utils/memoriesAudio';

/**
 * Custom hook encapsulating horizontal Polaroid gallery scrolling, pointer drag,
 * wheel-to-horizontal translation, scroll bounds tracking, and lightbox navigation.
 */
export function useMemoriesGallery(memoriesList: MemoryItem[]) {
  const [selectedMemory, setSelectedMemory] = useState<MemoryItem | null>(null);
  const [isGrabbing, setIsGrabbing] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const hasCapturedPointerRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftStartRef = useRef(0);
  const dragDistanceRef = useRef(0);

  const checkScrollBounds = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 24);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 24);
  }, []);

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

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY * 1.15;
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    isDraggingRef.current = true;
    hasCapturedPointerRef.current = false;
    dragDistanceRef.current = 0;
    startXRef.current = e.clientX;
    scrollLeftStartRef.current = el.scrollLeft;
    setIsGrabbing(true);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    const dx = e.clientX - startXRef.current;
    dragDistanceRef.current = Math.abs(dx);

    if (!hasCapturedPointerRef.current && dragDistanceRef.current > 6) {
      hasCapturedPointerRef.current = true;
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // Graceful fallback
      }
    }

    el.scrollLeft = scrollLeftStartRef.current - dx;
  }, []);

  const endPointerDrag = useCallback((e: React.PointerEvent) => {
    if (!isDraggingRef.current && !hasCapturedPointerRef.current) return;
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
  }, []);

  const handleSelectMemory = useCallback((memory: MemoryItem) => {
    if (dragDistanceRef.current > 6) return;
    setSelectedMemory(memory);
    memoriesAudio.playPageTurn();
  }, []);

  const handleScrollLeft = useCallback(() => {
    scrollContainerRef.current?.scrollBy({ left: -360, behavior: 'smooth' });
  }, []);

  const handleScrollRight = useCallback(() => {
    scrollContainerRef.current?.scrollBy({ left: 360, behavior: 'smooth' });
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setSelectedMemory(null);
  }, []);

  const currentLightboxIndex = selectedMemory
    ? memoriesList.findIndex((m) => m.id === selectedMemory.id)
    : -1;
  const hasPrev = currentLightboxIndex > 0;
  const hasNext =
    currentLightboxIndex >= 0 && currentLightboxIndex < memoriesList.length - 1;

  const handlePrevMemory = useCallback(() => {
    if (currentLightboxIndex > 0) {
      setSelectedMemory(memoriesList[currentLightboxIndex - 1]);
      memoriesAudio.playPageTurn();
    }
  }, [currentLightboxIndex, memoriesList]);

  const handleNextMemory = useCallback(() => {
    if (currentLightboxIndex >= 0 && currentLightboxIndex < memoriesList.length - 1) {
      setSelectedMemory(memoriesList[currentLightboxIndex + 1]);
      memoriesAudio.playPageTurn();
    }
  }, [currentLightboxIndex, memoriesList]);

  return {
    scrollContainerRef,
    selectedMemory,
    isGrabbing,
    canScrollLeft,
    canScrollRight,
    hasPrev,
    hasNext,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp: endPointerDrag,
    handlePointerCancel: endPointerDrag,
    handleSelectMemory,
    handleScrollLeft,
    handleScrollRight,
    handleCloseLightbox,
    handlePrevMemory,
    handleNextMemory,
  };
}
