'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { paginateLetter, type LetterContentConfig } from '../constants/letterContent';

/**
 * Custom hook encapsulating responsive multi-page pagination, typewriter reveal,
 * keyboard shortcuts (Space/Enter to skip, Left/Right arrows to turn pages), and page scroll reset.
 */
export function useLoveLetter(letter: LetterContentConfig) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 639px)');
    const updateMatch = () => setIsMobile(mediaQuery.matches);
    updateMatch();

    mediaQuery.addEventListener('change', updateMatch);
    return () => mediaQuery.removeEventListener('change', updateMatch);
  }, []);

  const pages = useMemo(
    () => paginateLetter(letter, { isMobile }),
    [letter, isMobile]
  );

  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [revealedChars, setRevealedChars] = useState(0);
  const [hasStartedTyping, setHasStartedTyping] = useState(false);
  const [highestCompletedPage, setHighestCompletedPage] = useState(-1);
  const [isAllComplete, setIsAllComplete] = useState(false);

  const scrollAreaRef = useRef<HTMLDivElement | null>(null);

  const safePageIndex = Math.min(currentPageIndex, Math.max(0, pages.length - 1));
  const currentPage = pages[safePageIndex];

  const pageTotalChars = useMemo(() => {
    if (!currentPage) return 0;
    const salutationLen = currentPage.showSalutation ? letter.salutation.length : 0;
    const bodyLen = currentPage.paragraphs.reduce((sum, p) => sum + p.text.length, 0);
    return salutationLen + bodyLen;
  }, [currentPage, letter.salutation.length]);

  const isCurrentPageComplete =
    isAllComplete ||
    highestCompletedPage >= safePageIndex ||
    revealedChars >= pageTotalChars;

  useEffect(() => {
    const startTimer = window.setTimeout(() => {
      setHasStartedTyping(true);
    }, 650);

    return () => window.clearTimeout(startTimer);
  }, []);

  useEffect(() => {
    if (!hasStartedTyping || isCurrentPageComplete) return;

    const interval = window.setInterval(() => {
      setRevealedChars((prev) => {
        const next = prev + letter.charsPerTick;
        if (next >= pageTotalChars) {
          setHighestCompletedPage((h) => Math.max(h, safePageIndex));
          if (safePageIndex >= pages.length - 1) {
            setIsAllComplete(true);
          }
          return pageTotalChars;
        }
        return next;
      });
    }, letter.tickIntervalMs);

    return () => window.clearInterval(interval);
  }, [
    hasStartedTyping,
    isCurrentPageComplete,
    pageTotalChars,
    safePageIndex,
    pages.length,
    letter.charsPerTick,
    letter.tickIntervalMs,
  ]);

  useEffect(() => {
    if (safePageIndex >= pages.length - 1 && isCurrentPageComplete && !isAllComplete) {
      setHighestCompletedPage((h) => Math.max(h, safePageIndex));
      setIsAllComplete(true);
    }
  }, [safePageIndex, pages.length, isCurrentPageComplete, isAllComplete]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = 0;
    }
  }, [safePageIndex]);

  const goToPage = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= pages.length) return;
      const targetPage = pages[nextIndex];
      const targetLen =
        (targetPage.showSalutation ? letter.salutation.length : 0) +
        targetPage.paragraphs.reduce((sum, p) => sum + p.text.length, 0);

      if (nextIndex > safePageIndex) {
        setHighestCompletedPage((h) => Math.max(h, safePageIndex));
      }

      setCurrentPageIndex(nextIndex);
      if (isAllComplete || highestCompletedPage >= nextIndex) {
        setRevealedChars(targetLen);
      } else {
        setRevealedChars(0);
        setHasStartedTyping(true);
      }
    },
    [pages, safePageIndex, isAllComplete, highestCompletedPage, letter.salutation.length]
  );

  const handleSkip = useCallback(() => {
    setHasStartedTyping(true);
    setRevealedChars(pageTotalChars);
    setHighestCompletedPage(pages.length - 1);
    setIsAllComplete(true);
  }, [pageTotalChars, pages.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'Enter') && !isAllComplete) {
        e.preventDefault();
        handleSkip();
      } else if (e.key === 'ArrowRight' && safePageIndex < pages.length - 1) {
        goToPage(safePageIndex + 1);
      } else if (e.key === 'ArrowLeft' && safePageIndex > 0) {
        goToPage(safePageIndex - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAllComplete, handleSkip, safePageIndex, pages.length, goToPage]);

  return {
    pages,
    safePageIndex,
    currentPage,
    scrollAreaRef,
    isCurrentPageComplete,
    isAllComplete,
    effectiveRevealedChars: isCurrentPageComplete ? pageTotalChars : revealedChars,
    goToPage,
    handleSkip,
  };
}
