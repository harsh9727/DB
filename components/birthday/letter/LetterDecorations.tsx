'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface PetalSpec {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  driftX: number;
  rotateStart: number;
  rotateEnd: number;
  opacity: number;
}

interface DustSpec {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: number;
  delay: number;
}

const PETALS: PetalSpec[] = [
  { id: 1, left: '8%', size: 11, duration: 15, delay: 0, driftX: 28, rotateStart: 12, rotateEnd: 145, opacity: 0.55 },
  { id: 2, left: '22%', size: 9, duration: 18, delay: 3.5, driftX: -22, rotateStart: -20, rotateEnd: 110, opacity: 0.45 },
  { id: 3, left: '78%', size: 10, duration: 16, delay: 1.5, driftX: -26, rotateStart: 30, rotateEnd: 165, opacity: 0.5 },
  { id: 4, left: '91%', size: 12, duration: 19, delay: 5, driftX: -18, rotateStart: -15, rotateEnd: 130, opacity: 0.45 },
  { id: 5, left: '14%', size: 8, duration: 17, delay: 7.5, driftX: 20, rotateStart: 5, rotateEnd: 120, opacity: 0.4 },
  { id: 6, left: '85%', size: 9, duration: 14, delay: 6, driftX: 16, rotateStart: -25, rotateEnd: 95, opacity: 0.42 },
];

const DUST_PARTICLES: DustSpec[] = [
  { id: 1, left: '12%', top: '24%', size: 4, duration: 5.5, delay: 0.2 },
  { id: 2, left: '86%', top: '20%', size: 5, duration: 6.2, delay: 1.1 },
  { id: 3, left: '18%', top: '68%', size: 4, duration: 5.0, delay: 2.0 },
  { id: 4, left: '82%', top: '72%', size: 5, duration: 6.8, delay: 0.7 },
  { id: 5, left: '50%', top: '14%', size: 3.5, duration: 5.8, delay: 1.8 },
  { id: 6, left: '34%', top: '84%', size: 4, duration: 6.0, delay: 2.6 },
  { id: 7, left: '68%', top: '82%', size: 4.5, duration: 5.4, delay: 0.4 },
];

/**
 * Minimal, ambient botanical & warm natural-light decorations for Step 06.
 * Renders gentle floating dried flower petals, warm dust motes, and subtle sunlight drift
 * without disturbing readability or shifting the paper.
 */
export function LetterDecorations() {
  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none">
      {/* Warm sunlit glowing dust particles floating softly */}
      {DUST_PARTICLES.map((particle) => (
        <motion.span
          key={particle.id}
          style={{
            left: particle.left,
            top: particle.top,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
          }}
          animate={{
            y: [0, -14, 0],
            opacity: [0.15, 0.65, 0.15],
            scale: [0.85, 1.2, 0.85],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute rounded-full bg-amber-100 shadow-[0_0_8px_rgba(253,230,138,0.85)]"
        />
      ))}

      {/* Gentle floating ivory/dried botanical flower petals around outer edges */}
      {PETALS.map((petal) => (
        <motion.div
          key={petal.id}
          style={{
            left: petal.left,
            top: '-5%',
            width: `${petal.size}px`,
            height: `${petal.size * 1.35}px`,
          }}
          animate={{
            y: ['0vh', '108vh'],
            x: [0, petal.driftX, -petal.driftX * 0.4, petal.driftX * 0.5],
            rotate: [petal.rotateStart, petal.rotateEnd],
            opacity: [0, petal.opacity, petal.opacity, 0],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute"
        >
          <svg viewBox="0 0 24 32" className="h-full w-full drop-shadow-[0_2px_3px_rgba(92,68,44,0.18)]" fill="none">
            <path
              d="M12 1C18 7 22 15 20 23C18.5 28.5 14.5 31 12 31C9.5 31 5.5 28.5 4 23C2 15 6 7 12 1Z"
              fill="#fbf6ec"
              fillOpacity="0.92"
            />
            <path
              d="M12 4C12 12 12 21 12 28"
              stroke="#dfceb4"
              strokeWidth="0.8"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

