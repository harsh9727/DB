'use client';

import React from 'react';
import { m, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { useSiteContent } from '@/hooks/useSiteContent';
import { useLoveLetter } from '../hooks/useLoveLetter';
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
 * STEP 09: A Letter From My Heart 💌
 * Wide widescreen vintage handmade paper letter card atop the Screen 1 burgundy
 * background, with automatic multi-page pagination when content exceeds a single
 * view, smooth per-page typing animation, Skip option, and corner botanical framing.
 */
export function VintageLetter({ onNext, hasNextStep = true }: VintageLetterProps) {
  const { letter } = useSiteContent();
  const {
    pages,
    safePageIndex,
    currentPage,
    scrollAreaRef,
    isCurrentPageComplete,
    isAllComplete,
    effectiveRevealedChars,
    goToPage,
    handleSkip,
  } = useLoveLetter(letter);

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
      style={{
        paddingTop: 'max(3.6rem, calc(env(safe-area-inset-top) + 3.1rem))',
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
      }}
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-transparent px-3 sm:px-6 select-none"
    >
      <LetterDecorations />

      <div className="relative z-20 flex-1 w-full flex items-center justify-center min-h-0 py-1">
        <m.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          data-protected-media="true"
          onContextMenu={(e) => e.preventDefault()}
          className="relative flex flex-col w-[94vw] max-w-[440px] h-full max-h-[76dvh] sm:max-h-none sm:h-auto sm:w-[min(94vw,1060px,calc(72dvh*1376/768))] sm:max-w-[94vw] sm:aspect-[1376/768] overflow-hidden rounded-xl shadow-[0_26px_65px_rgba(0,0,0,0.62),0_0_45px_rgba(244,63,94,0.16)] border border-[#e8dccb]/25"
        >
          <Image
            src={letter.backgroundImage}
            alt="Vintage Handmade Letter Paper with Dried White Flowers"
            fill
            priority
            draggable={false}
            sizes="(max-width: 640px) 100vw, 1060px"
            className="hidden sm:block object-cover object-center pointer-events-none select-none"
          />

          <Image
            src={letter.mobileBackgroundImage}
            alt="Vintage Handmade Letter Paper with Dried White Flowers"
            fill
            priority
            draggable={false}
            sizes="94vw"
            className="block sm:hidden object-cover object-center pointer-events-none select-none"
          />

          <div className="relative z-10 flex h-full w-full flex-col justify-between px-[15%] pt-[clamp(96px,17.5dvh,138px)] pb-[14%] sm:px-[16.5%] sm:pt-[9%] sm:pb-[8%]">
            <div
              ref={scrollAreaRef}
              className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden touch-pan-y pr-1 scrollbar-none [&::-webkit-scrollbar]:hidden"
            >
              <AnimatePresence mode="popLayout">
                <m.div
                  key={safePageIndex}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="flex flex-col justify-start"
                >
                  {currentPage?.showHeading && <LetterHeading title={letter.heading} />}

                  {currentPage && (
                    <LetterContent
                      salutation={letter.salutation}
                      showSalutation={currentPage.showSalutation}
                      paragraphs={currentPage.paragraphs}
                      revealedChars={effectiveRevealedChars}
                      isComplete={isCurrentPageComplete}
                    />
                  )}

                  {currentPage?.showSignature && (
                    <LetterSignature
                      closing={letter.closing}
                      signature={letter.signature}
                      finalWish={letter.finalWish}
                      visible={isCurrentPageComplete}
                    />
                  )}
                </m.div>
              </AnimatePresence>
            </div>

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
        </m.div>
      </div>

      <div className="relative z-30 w-full flex justify-center flex-shrink-0 pt-1">
        <LetterNavigation
          isComplete={isAllComplete}
          isFinalStep={!hasNextStep}
          hasNextPage={safePageIndex < pages.length - 1}
          continueLabel={letter.continueButtonLabel}
          onContinue={onNext}
          onNextPage={() => goToPage(safePageIndex + 1)}
          onFinishReading={handleSkip}
        />
      </div>
    </m.div>
  );
}
