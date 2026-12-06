'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface StepTransitionProps {
  stepKey: string | number;
  direction: number; // 1 = forward (slide left), -1 = backward (slide right)
  children: React.ReactNode;
}

const variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? '40vw' : '-40vw',
    opacity: 0,
    scale: 0.98,
  }),
  center: {
    zIndex: 1,
    x: 0,
    opacity: 1,
    scale: 1,
    transition: {
      x: { type: 'spring', stiffness: 280, damping: 30 },
      opacity: { duration: 0.35, ease: 'easeOut' },
      scale: { duration: 0.35, ease: 'easeOut' },
    },
  },
  exit: (direction: number) => ({
    zIndex: 0,
    x: direction > 0 ? '-40vw' : '40vw',
    opacity: 0,
    scale: 0.98,
    transition: {
      duration: 0.25,
      ease: 'easeIn',
    },
  }),
};

export function StepTransition({ stepKey, direction, children }: StepTransitionProps) {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={stepKey}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0 flex h-full w-full flex-col items-center justify-center overflow-hidden"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
