'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

interface LetterHeadingProps {
  title: string;
}

/**
 * Hand-inscribed heading near the top of the vintage paper.
 * Uses elegant dark brown serif/calligraphy styling with a delicate heart flourish.
 */
export function LetterHeading({ title }: LetterHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, delay: 0.25, ease: 'easeOut' }}
      className="flex flex-col items-center text-center mb-2.5 sm:mb-4 flex-shrink-0"
    >
      <h1 className="font-playfair italic text-xl sm:text-2xl md:text-[28px] font-semibold tracking-wide text-[#3b2316] leading-snug">
        {title}
      </h1>

      {/* Delicate ink & heart ornament below heading */}
      <div className="mt-1.5 flex items-center justify-center gap-2.5">
        <span className="h-px w-10 sm:w-14 bg-gradient-to-r from-transparent via-[#8c5e42]/55 to-[#8c5e42]/75" />
        <Heart
          className="h-3.5 w-3.5 text-[#9f3843] fill-[#b94a55]/85 drop-shadow-[0_1px_1px_rgba(59,35,22,0.15)]"
        />
        <span className="h-px w-10 sm:w-14 bg-gradient-to-l from-transparent via-[#8c5e42]/55 to-[#8c5e42]/75" />
      </div>
    </motion.div>
  );
}
