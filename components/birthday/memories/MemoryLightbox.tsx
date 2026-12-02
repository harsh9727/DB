'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import { MemoryItem } from '@/lib/memories';

interface MemoryLightboxProps {
  memory: MemoryItem | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function MemoryLightbox({
  memory,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: MemoryLightboxProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && onPrev && hasPrev) {
        onPrev();
      } else if (e.key === 'ArrowRight' && onNext && hasNext) {
        onNext();
      }
    };

    if (memory) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [memory, onClose, onPrev, onNext, hasPrev, hasNext]);

  const lightboxContent = (
    <AnimatePresence>
      {memory && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/80 backdrop-blur-md cursor-zoom-out select-none"
        >
          {/* Lightbox Polaroid Card */}
          <div
            key={memory.id}
            onClick={(e) => e.stopPropagation()}
            className="relative flex flex-col items-center max-w-xl w-full max-h-[92vh] rounded-2xl sm:rounded-3xl bg-[#fefcf9] p-3.5 sm:p-5 shadow-[0_25px_60px_rgba(0,0,0,0.65)] border-4 sm:border-[5px] border-white cursor-default overflow-hidden"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              aria-label="Close Lightbox"
              className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-30 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-burgundy-950/75 text-cream-50 hover:bg-rose-600 transition-colors duration-200 shadow-md cursor-pointer"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            {/* Left Nav Button */}
            {onPrev && hasPrev && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPrev();
                }}
                aria-label="Previous Memory"
                className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-30 flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-burgundy-950/80 text-white hover:bg-rose-600 shadow-lg transition-transform hover:scale-105 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            )}

            {/* Right Nav Button */}
            {onNext && hasNext && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onNext();
                }}
                aria-label="Next Memory"
                className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-30 flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-burgundy-950/80 text-white hover:bg-rose-600 shadow-lg transition-transform hover:scale-105 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            )}

            {/* Photo Container */}
            <div className="relative w-full h-[45vh] sm:h-[54vh] rounded-xl sm:rounded-2xl overflow-hidden bg-neutral-900 shadow-inner">
              <Image
                src={memory.image}
                alt={memory.title}
                fill
                priority
                className="object-contain"
              />
            </div>

            {/* Polaroid Chin: Caption & Story Details Below Image */}
            <div className="mt-2.5 sm:mt-3.5 w-full text-center px-2">
              <div className="flex items-center justify-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                  <Calendar className="h-3 w-3 text-rose-500" />
                  {memory.date}
                </span>
                <span className="text-neutral-300">•</span>
                <span className="text-[11px] text-neutral-500 font-medium">
                  Memory #{memory.id}
                </span>
              </div>

              <h3 className="font-playfair italic text-lg sm:text-2xl font-bold text-burgundy-950 mb-1 leading-tight">
                {memory.title}
              </h3>

              <p className="font-sans italic text-xs sm:text-sm text-rose-800 font-medium flex items-center justify-center gap-1.5 mb-1.5">
                <Heart className="h-3.5 w-3.5 text-rose-500 fill-current" />
                <span>{memory.caption}</span>
                <Heart className="h-3.5 w-3.5 text-rose-500 fill-current" />
              </p>

              {/* Emotional Description */}
              <p className="font-sans text-xs sm:text-sm text-neutral-600 font-light max-w-md mx-auto leading-relaxed">
                {memory.description}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (!mounted) return null;
  return createPortal(lightboxContent, document.body);
}
