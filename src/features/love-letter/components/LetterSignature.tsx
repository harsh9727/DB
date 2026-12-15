'use client';

import React from 'react';
import { m } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';

interface LetterSignatureProps {
  closing: string;
  signature: string;
  finalWish?: string;
  visible: boolean;
}

/**
 * Romantic closing, handwritten signature, and final Happy Birthday wish
 * right-aligned at the bottom of the final page once typing completes.
 */
export function LetterSignature({
  closing,
  signature,
  finalWish,
  visible,
}: LetterSignatureProps) {
  if (!visible) {
    return null;
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, ease: 'easeOut' }}
      className="mt-3 sm:mt-4 w-full text-right pr-1 sm:pr-2 select-none"
    >
      <p className="font-handwriting text-[11.5px] sm:text-[13.5px] md:text-[14.5px] text-[#4b3022] leading-snug">
        {closing}
      </p>

      <div className="mt-0.5 inline-flex items-center justify-end gap-2">
        <m.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: [1, 1.18, 1], opacity: 1 }}
          transition={{
            opacity: { duration: 0.5, delay: 0.3 },
            scale: { duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 },
          }}
          className="inline-flex items-center justify-center rounded-full bg-[#b94a55]/12 p-1 shadow-[0_0_12px_rgba(185,74,85,0.3)]"
        >
          <Heart className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#a43844] fill-[#b94a55]/85" />
        </m.span>

        <p className="font-calligraphy text-lg sm:text-xl md:text-2xl text-[#66242a] tracking-wide">
          {signature}
        </p>
      </div>

      {finalWish?.trim() && (
        <div className="mt-1 inline-flex w-full items-center justify-end gap-1.5">
          <Sparkles className="h-3 w-3 text-[#9b5d2b] flex-shrink-0" />
          <p className="font-playfair italic font-semibold text-[12px] sm:text-[13.5px] md:text-[14.5px] text-[#7c292b] tracking-wide">
            {finalWish}
          </p>
        </div>
      )}
    </m.div>
  );
}
