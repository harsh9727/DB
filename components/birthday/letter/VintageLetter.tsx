'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { paginateLetter } from '@/lib/letter-content';
import { useSiteContent } from '../SiteContentContext';
import { LetterDecorations } from './LetterDecorations';
import { LetterHeading } from './LetterHeading';
import { LetterContent } from './LetterContent';
import { LetterSignature } from './LetterSignature';
import { LetterPagination } from './LetterPagination';
import { LetterNavigation } from './LetterNavigation';

interface VintageLetterProps {
  onNext: () => void;
  onBack?: () => void;
  hasNextStep?: boolean;
}

/**
 * STEP 08: A Letter From My Heart 💌
 * Wide widescreen vintage handmade paper letter card atop the Screen 1 burgundy
 * background, with automatic multi-page pagination when content exceeds a single
 * view, smooth per-page typing animation, Skip option, and corner botanical framing.
 */
export function VintageLetter({ onNext, hasNextStep = true }: VintageLetterProps) {
  const { letter } = useSiteContent();
  const [isMobile, setIsMobile] = useState<boolean>(false);

  // Sync mobile vs desktop layout breakpoint for responsive pagination sizing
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

  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [revealedChars, setRevealedChars] = useState<number>(0);
  const [hasStartedTyping, setHasStartedTyping] = useState<boolean>(false);
  const [highestCompletedPage, setHighestCompletedPage] = useState<number>(-1);
  const [isAllComplete, setIsAllComplete] = useState<boolean>(false);

  const scrollAreaRef = useRef<HTMLDivElement | null>(null);

  // Keep currentPageIndex within bounds if viewport resizes and changes page count
  const safePageIndex = Math.min(currentPageIndex, Math.max(0, pages.length - 1));
  const currentPage = pages[safePageIndex];

  // Calculate total typable characters on the active page
  const pageTotalChars = useMemo(() => {
    if (!currentPage) return 0;
    const salutationLen = currentPage.showSalutation
      ? letter.salutation.length
      : 0;
    const bodyLen = currentPage.paragraphs.reduce(
      (sum, p) => sum + p.text.length,
      0
    );
    return salutationLen + bodyLen;
  }, [currentPage]);

  const isCurrentPageComplete =
    isAllComplete ||
    highestCompletedPage >= safePageIndex ||
    revealedChars >= pageTotalChars;

  // Brief pause while vintage paper & heading fade in before writing begins
  useEffect(() => {
    const startTimer = window.setTimeout(() => {
      setHasStartedTyping(true);
    }, 650);

    return () => window.clearTimeout(startTimer);
  }, []);

  // Typing loop for the active page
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

  // Reset internal scroll to top whenever turning pages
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

      setCurrentPageIndex(nextIndex);
      if (isAllComplete || highestCompletedPage >= nextIndex) {
        setRevealedChars(targetLen);
      } else {
        setRevealedChars(0);
        setHasStartedTyping(true);
      }
    },
    [pages, isAllComplete, highestCompletedPage, letter.salutation.length]
  );

  const handleSkip = useCallback(() => {
    setHasStartedTyping(true);
    setRevealedChars(pageTotalChars);
    setHighestCompletedPage(pages.length - 1);
    setIsAllComplete(true);
  }, [pageTotalChars, pages.length]);

  // Allow keyboard Space / Enter to skip typing, Left/Right arrows to flip pages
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

  const effectiveRevealedChars = isCurrentPageComplete
    ? pageTotalChars
    : revealedChars;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
      style={{
        paddingTop: 'max(3.6rem, calc(env(safe-area-inset-top) + 3.1rem))',
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
      }}
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-transparent px-3 sm:px-6 select-none"
    >
      {/* Minimal ambient golden motes & petals harmonized with Screen 1 background */}
      <LetterDecorations />

      {/* Centered Wide Widescreen Vintage Paper Card */}
      <div className="relative z-20 flex-1 w-full flex items-center justify-center min-h-0 py-1">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex flex-col w-[94vw] max-w-[440px] h-full max-h-[76dvh] sm:max-h-none sm:h-auto sm:w-[min(94vw,1060px,calc(72dvh*1376/768))] sm:max-w-[94vw] sm:aspect-[1376/768] overflow-hidden rounded-xl shadow-[0_26px_65px_rgba(0,0,0,0.62),0_0_45px_rgba(244,63,94,0.16)] border border-[#e8dccb]/25"
        >
          {/* Wide 16:9 Horizontal Paper Image for Tablet & Desktop */}
          <Image
            src={letter.backgroundImage}
            alt="Vintage Handmade Letter Paper with Dried White Flowers"
            fill
            priority
            sizes="(max-width: 640px) 100vw, 1060px"
            className="hidden sm:block object-cover object-center pointer-events-none select-none"
          />

          {/* Portrait Paper Image for Mobile */}
          <Image
            src={letter.mobileBackgroundImage}
            alt="Vintage Handmade Letter Paper with Dried White Flowers"
            fill
            priority
            sizes="94vw"
            className="block sm:hidden object-cover object-center pointer-events-none select-none"
          />

          {/* Safe Inner Writing Zone: Keeps text cleanly inside botanical corner & top paperclip margins */}
          <div className="relative z-10 flex h-full w-full flex-col justify-between px-[15%] pt-[clamp(96px,17.5dvh,138px)] pb-[14%] sm:px-[16.5%] sm:pt-[9%] sm:pb-[8%]">
            <div
              ref={scrollAreaRef}
              className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-1 scrollbar-none [&::-webkit-scrollbar]:hidden"
            >
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={safePageIndex}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="flex flex-col justify-start"
                >
                  {/* Heading on Page 1 */}
                  {currentPage?.showHeading && (
                    <LetterHeading title={letter.heading} />
                  )}

                  {/* Body Paragraphs for Active Page */}
                  {currentPage && (
                    <LetterContent
                      salutation={letter.salutation}
                      showSalutation={currentPage.showSalutation}
                      paragraphs={currentPage.paragraphs}
                      revealedChars={effectiveRevealedChars}
                      isComplete={isCurrentPageComplete}
                    />
                  )}

                  {/* Closing & Signature on Final Page once typing finishes */}
                  {currentPage?.showSignature && (
                    <LetterSignature
                      closing={letter.closing}
                      signature={letter.signature}
                      visible={isCurrentPageComplete}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Automatic Vintage Pagination Bar (only rendered when pages.length > 1) */}
            <LetterPagination
              currentPage={safePageIndex}
              totalPages={pages.length}
              highlightNext={
                isCurrentPageComplete &&
                !isAllComplete &&
                safePageIndex < pages.length - 1
              }
              onPrevPage={() => goToPage(safePageIndex - 1)}
              onNextPage={() => goToPage(safePageIndex + 1)}
              onSelectPage={goToPage}
            />
          </div>
        </motion.div>
      </div>

      {/* Bottom Navigation: Skip while typing, Continue or Final Celebration when letter finishes */}
      <div className="relative z-30 w-full flex justify-center flex-shrink-0 pt-1">
        <LetterNavigation
          isComplete={isAllComplete}
          isFinalStep={!hasNextStep}
          continueLabel={letter.continueButtonLabel}
          skipLabel={letter.skipButtonLabel}
          onContinue={onNext}
          onSkip={handleSkip}
        />
      </div>
    </motion.div>
  );
}
