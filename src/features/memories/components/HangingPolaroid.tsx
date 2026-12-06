'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import type { MemoryItem } from '../constants/memoriesData';
import { WoodenClip } from './WoodenClip';
import { Maximize2, Play, Film, Music } from 'lucide-react';

interface HangingPolaroidProps {
  memory: MemoryItem;
  index: number;
  isSelected?: boolean;
  onSelect: (memory: MemoryItem) => void;
  isFirst?: boolean;
  isLast?: boolean;
}

/**
 * Hanging Polaroid photograph clamped with a wooden clothespin onto the single continuous fairy-light string.
 * Renders the top draped wire segment and glowing warm amber LED bulbs, connecting seamlessly to neighbors.
 */
export function HangingPolaroid({
  memory,
  index,
  isSelected = false,
  onSelect,
  isFirst = false,
  isLast = false,
}: HangingPolaroidProps) {
  const baseTilt = memory.rotation || 0;
  const isVideo = memory.mediaType === 'video' && Boolean(memory.video);
  const hasPhotoMusic = !isVideo && Boolean(memory.music?.trim());

  return (
    <div className="relative flex flex-col items-center flex-shrink-0 select-none w-[198px] min-[375px]:w-[215px] sm:w-[245px] md:w-[270px] lg:w-[290px] mx-1.5 sm:mx-2.5 md:mx-3.5">
      {/* --- Continuous Fairy Light Wire Segment & Bulbs above this Polaroid --- */}
      <div className="pointer-events-none relative w-full h-11 sm:h-12 overflow-visible">
        {/* Lead-in wire if first item */}
        {isFirst && (
          <div className="absolute top-2.5 -left-16 sm:-left-24 w-16 sm:w-24 h-5 pointer-events-none">
            <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="w-full h-full overflow-visible">
              <path
                d="M 0 5 Q 50 25, 100 15"
                fill="none"
                stroke="url(#fairyWireGrad)"
                strokeWidth="1.8"
                strokeLinecap="round"
                filter="url(#fairyWireShadow)"
              />
            </svg>
            {/* Lead-in glowing bulb */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="absolute -inset-2.5 rounded-full bg-amber-400/40 blur-[5px]" />
              <div className="relative h-2 w-2 rounded-full bg-gradient-to-tr from-amber-300 via-amber-100 to-white shadow-[0_0_8px_#fde047]" />
            </div>
          </div>
        )}

        {/* Lead-out wire if last item */}
        {isLast && (
          <div className="absolute top-2.5 -right-16 sm:-right-24 w-16 sm:w-24 h-5 pointer-events-none">
            <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="w-full h-full overflow-visible">
              <path
                d="M 0 15 Q 50 25, 100 5"
                fill="none"
                stroke="url(#fairyWireGrad)"
                strokeWidth="1.8"
                strokeLinecap="round"
                filter="url(#fairyWireShadow)"
              />
            </svg>
            {/* Lead-out glowing bulb */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="absolute -inset-2.5 rounded-full bg-amber-400/40 blur-[5px]" />
              <div className="relative h-2 w-2 rounded-full bg-gradient-to-tr from-amber-300 via-amber-100 to-white shadow-[0_0_8px_#fde047]" />
            </div>
          </div>
        )}

        {/* Seamless Draped Fairy Light Wire across this card slot:
            From (0, 15) curves down to (25, 32), rises to clip at (50, 16),
            curves down to (75, 32), rises to (100, 15) to connect to next card! */}
        <svg
          viewBox="0 0 100 40"
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
        >
          <defs>
            <linearGradient id="fairyWireGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#b4834b" stopOpacity="0.75" />
              <stop offset="25%" stopColor="#d9a868" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#f5ca88" stopOpacity="1" />
              <stop offset="75%" stopColor="#d9a868" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#b4834b" stopOpacity="0.75" />
            </linearGradient>
            <filter id="fairyWireShadow" x="-10%" y="-20%" width="120%" height="150%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.2" floodColor="#784e24" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* Ambient warm golden glow along wire */}
          <path
            d="M 0 15 Q 25 32, 50 16 Q 75 32, 100 15"
            fill="none"
            stroke="rgba(251, 191, 36, 0.28)"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Core Twine Wire */}
          <path
            d="M 0 15 Q 25 32, 50 16 Q 75 32, 100 15"
            fill="none"
            stroke="url(#fairyWireGrad)"
            strokeWidth="1.6"
            strokeLinecap="round"
            filter="url(#fairyWireShadow)"
          />
        </svg>

        {/* Left curve glowing bulb (x = 24%) */}
        <div className="absolute left-[24%] top-[65%] -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <motion.div
            animate={{
              scale: [0.92, 1.28, 0.95],
              opacity: [0.65, 0.95, 0.7],
            }}
            transition={{
              repeat: Infinity,
              duration: 2.2 + (index % 3) * 0.4,
              delay: (index * 0.4) % 2,
              ease: 'easeInOut',
            }}
            className="absolute -inset-3 sm:-inset-4 rounded-full bg-amber-400/40 blur-[6px]"
          />
          <div className="absolute -inset-1.5 rounded-full bg-amber-300/75 blur-[2.5px]" />
          <div className="relative h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-gradient-to-tr from-amber-300 via-amber-100 to-white shadow-[0_0_10px_rgba(253,224,71,0.95)]" />
        </div>

        {/* Center clip glowing bulb (x = 50%, sits just above the wooden clip) */}
        <div className="absolute left-[50%] top-[28%] -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30">
          <motion.div
            animate={{
              scale: [1, 1.35, 1.05],
              opacity: [0.75, 1, 0.8],
            }}
            transition={{
              repeat: Infinity,
              duration: 2.5 + ((index + 1) % 3) * 0.35,
              delay: ((index * 0.5) + 0.3) % 2,
              ease: 'easeInOut',
            }}
            className="absolute -inset-3 sm:-inset-4 rounded-full bg-amber-400/45 blur-[6px]"
          />
          <div className="absolute -inset-1.5 rounded-full bg-amber-300/80 blur-[2.5px]" />
          <div className="relative h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-gradient-to-tr from-amber-200 via-white to-amber-100 shadow-[0_0_10px_rgba(253,224,71,1)]" />
        </div>

        {/* Right curve glowing bulb (x = 76%) */}
        <div className="absolute left-[76%] top-[65%] -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <motion.div
            animate={{
              scale: [0.95, 1.25, 0.92],
              opacity: [0.7, 0.98, 0.68],
            }}
            transition={{
              repeat: Infinity,
              duration: 2.4 + ((index + 2) % 3) * 0.4,
              delay: ((index * 0.6) + 0.7) % 2,
              ease: 'easeInOut',
            }}
            className="absolute -inset-3 sm:-inset-4 rounded-full bg-amber-400/40 blur-[6px]"
          />
          <div className="absolute -inset-1.5 rounded-full bg-amber-300/75 blur-[2.5px]" />
          <div className="relative h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-gradient-to-tr from-amber-300 via-amber-100 to-white shadow-[0_0_10px_rgba(253,224,71,0.95)]" />
        </div>

        {/* Wooden Clothespin / Peg clamped directly onto the wire at the center apex */}
        <div className="absolute left-1/2 top-[34%] -translate-x-1/2 z-20 pointer-events-none">
          <WoodenClip size="md" />
        </div>
      </div>

      {/* --- Hanging Polaroid Card below the wooden clip --- */}
      <motion.div
        animate={{
          rotate: [baseTilt, baseTilt + 1.2, baseTilt - 1.2, baseTilt],
        }}
        transition={{
          repeat: Infinity,
          repeatType: 'mirror',
          duration: 4.8 + (index % 4) * 0.5,
          ease: 'easeInOut',
        }}
        whileHover={{
          scale: 1.06,
          zIndex: 50,
          rotate: 0,
          transition: { duration: 0.22 },
        }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onSelect(memory)}
        className={`relative z-10 hover:z-50 w-full rounded-xl bg-[#fefcf9] p-2 sm:p-2.5 pb-3 sm:pb-3.5 transition-shadow duration-300 cursor-pointer ${
          isSelected
            ? 'ring-2 ring-amber-400 shadow-[0_0_28px_rgba(251,191,36,0.75)]'
            : 'shadow-[0_12px_28px_rgba(0,0,0,0.22),0_2px_8px_rgba(0,0,0,0.12)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.32),0_0_20px_rgba(253,224,71,0.5)]'
        } border border-white/95 -mt-2 group`}
      >
        {/* Photo or Video Preview Container */}
        <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-neutral-900 shadow-inner">
          {isVideo ? (
            <video
              src={memory.video}
              poster={memory.image || undefined}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-106 pointer-events-none select-none"
            />
          ) : (
            <Image
              src={memory.image}
              alt={memory.title}
              fill
              sizes="(max-width: 640px) 180px, (max-width: 1024px) 220px, 260px"
              className="object-cover transition-transform duration-500 group-hover:scale-106 pointer-events-none select-none"
              draggable={false}
            />
          )}

          {/* Touch & Hover Enlarge / Play Icon Overlay & Interactive Button */}
          <div className="absolute inset-0 z-20 sm:bg-black/25 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 flex items-end justify-end p-1.5 sm:p-0 sm:items-center sm:justify-center">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(memory);
              }}
              aria-label={`View memory ${memory.id}: ${memory.title}`}
              className="relative z-30 h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-white/90 sm:bg-white/95 hover:bg-white flex items-center justify-center shadow-lg sm:transform sm:scale-90 sm:group-hover:scale-100 hover:scale-110 transition-all cursor-pointer"
            >
              {isVideo ? (
                <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-600 fill-rose-600 ml-0.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-600" />
              )}
            </button>
          </div>

          {/* Memory Number Badge */}
          <div className="pointer-events-none absolute top-1.5 left-1.5 z-10 rounded-full bg-black/45 backdrop-blur-xs px-1.5 py-0.5 text-[9px] font-semibold text-white/90">
            #{memory.id}
          </div>

          {/* Video Pill Indicator */}
          {isVideo && (
            <div className="pointer-events-none absolute top-1.5 right-1.5 z-10 inline-flex items-center gap-1 rounded-full bg-rose-600/85 px-1.5 py-0.5 text-[9px] font-semibold text-white shadow">
              <Film className="h-2.5 w-2.5" />
              <span>Video</span>
            </div>
          )}

          {/* Photo Music Indicator */}
          {hasPhotoMusic && (
            <div className="pointer-events-none absolute top-1.5 right-1.5 z-10 inline-flex items-center gap-1 rounded-full bg-amber-600/85 px-1.5 py-0.5 text-[9px] font-semibold text-white shadow">
              <Music className="h-2.5 w-2.5" />
              <span>Music</span>
            </div>
          )}
        </div>

        {/* Polaroid Chin with Handwritten Caption & Date */}
        <div className="mt-2 text-center px-1">
          <p className="font-playfair italic text-[12px] sm:text-[13px] md:text-[14px] font-bold text-neutral-800 truncate leading-snug">
            {memory.caption}
          </p>
          <div className="mt-1 flex items-center justify-center gap-1.5 text-[10px] sm:text-[11px] md:text-[11.5px] font-sans text-rose-700 font-semibold">
            <span>{memory.date}</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
