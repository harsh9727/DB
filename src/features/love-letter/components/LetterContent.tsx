'use client';

import React from 'react';
import { m } from 'framer-motion';
import { LetterParagraph } from '../constants/letterContent';

interface LetterContentProps {
  salutation: string;
  showSalutation?: boolean;
  paragraphs: LetterParagraph[];
  revealedChars: number;
  isComplete: boolean;
}

interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

/**
 * Splits a visible string segment so configured romantic phrases can be softly accentuated
 * in warm deep-sepia rose ink without breaking character-by-character typing.
 */
function splitByHighlights(text: string, highlights?: string[]): HighlightSegment[] {
  if (!highlights || highlights.length === 0 || !text) {
    return [{ text, highlighted: false }];
  }

  let segments: HighlightSegment[] = [{ text, highlighted: false }];

  for (const phrase of highlights) {
    if (!phrase) continue;
    const nextSegments: HighlightSegment[] = [];

    for (const seg of segments) {
      if (seg.highlighted) {
        nextSegments.push(seg);
        continue;
      }

      const parts = seg.text.split(phrase);
      parts.forEach((part, idx) => {
        if (part.length > 0) {
          nextSegments.push({ text: part, highlighted: false });
        }
        if (idx < parts.length - 1) {
          nextSegments.push({ text: phrase, highlighted: true });
        }
      });
    }

    segments = nextSegments;
  }

  return segments;
}

/**
 * Renders the romantic letter salutation and paragraphs directly on the vintage paper,
 * revealing smoothly character-by-character with subtle emotional highlights.
 */
export function LetterContent({
  salutation,
  showSalutation = true,
  paragraphs,
  revealedChars,
  isComplete,
}: LetterContentProps) {
  let cursorOffset = 0;

  // Slice salutation according to revealedChars only when shown on this page
  const salutationStart = cursorOffset;
  const salutationVisibleLen = showSalutation
    ? Math.max(0, Math.min(salutation.length, revealedChars - salutationStart))
    : 0;
  const visibleSalutation = showSalutation ? salutation.slice(0, salutationVisibleLen) : '';
  const isTypingSalutation =
    showSalutation &&
    !isComplete &&
    revealedChars >= salutationStart &&
    revealedChars < salutationStart + salutation.length;
  if (showSalutation) {
    cursorOffset += salutation.length;
  }

  return (
    <div className="w-full text-left font-handwriting text-[#382318]">
      {/* Salutation */}
      {showSalutation && salutationVisibleLen > 0 && (
        <p className="mb-2 sm:mb-3 text-[13.5px] sm:text-[16px] md:text-[17px] leading-relaxed text-[#5c2828]">
          <span>{visibleSalutation}</span>
          {isTypingSalutation && (
            <m.span
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.7, repeat: Infinity }}
              className="ml-0.5 inline-block h-3.5 w-[1.5px] bg-[#6b3a28] align-middle"
            />
          )}
        </p>
      )}

      {/* Letter Paragraphs */}
      <div className="space-y-1.5 sm:space-y-2">
        {paragraphs.map((paragraph) => {
          const pStart = cursorOffset;
          const pVisibleLen = Math.max(
            0,
            Math.min(paragraph.text.length, revealedChars - pStart)
          );
          cursorOffset += paragraph.text.length;

          if (pVisibleLen === 0) {
            return null;
          }

          const visibleText = paragraph.text.slice(0, pVisibleLen);
          const isTypingThis =
            !isComplete &&
            revealedChars >= pStart &&
            revealedChars < pStart + paragraph.text.length;

          const segments = splitByHighlights(visibleText, paragraph.highlights);

          return (
            <p
              key={paragraph.id}
              className={
                paragraph.role === 'chapter'
                  ? 'pt-2 sm:pt-2.5 pb-0.5 font-playfair italic font-semibold text-[13px] sm:text-[15px] md:text-[16px] leading-snug text-[#7c292b]'
                  : paragraph.role === 'wish'
                  ? 'pt-0.5 text-[12.5px] sm:text-[14.5px] md:text-[15.5px] leading-[1.55] text-[#6d272c]'
                  : 'text-[11.5px] sm:text-[13px] md:text-[14px] leading-[1.55] sm:leading-[1.6] text-[#3b2519]'
              }
            >
              {segments.map((seg, idx) =>
                seg.highlighted ? (
                  <span
                    key={idx}
                    className="text-[#74292e] underline decoration-[#b07960]/45 decoration-1 underline-offset-4"
                  >
                    {seg.text}
                  </span>
                ) : (
                  <span key={idx}>{seg.text}</span>
                )
              )}
              {isTypingThis && (
                <m.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.7, repeat: Infinity }}
                  className="ml-0.5 inline-block h-3.5 w-[1.5px] bg-[#6b3a28] align-middle"
                />
              )}
            </p>
          );
        })}
      </div>
    </div>
  );
}

