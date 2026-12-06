'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface RomanticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
  size?: 'md' | 'lg';
  fullWidth?: boolean;
  hoverScale?: number;
}

/**
 * Reusable romantic gradient pill CTA button with shimmer sweep and touch-safe height.
 */
export function RomanticButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  size = 'md',
  fullWidth = false,
  hoverScale = 1.04,
}: RomanticButtonProps) {
  const sizeClasses =
    size === 'lg'
      ? 'min-h-[48px] px-6 sm:px-10 py-3 sm:py-3.5 text-sm sm:text-base md:text-lg'
      : 'min-h-[46px] px-6 sm:px-9 py-2.5 sm:py-3 text-xs sm:text-sm md:text-base';

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={disabled ? undefined : { scale: hoverScale }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      onClick={onClick}
      className={`btn-romantic group relative inline-flex max-w-full items-center justify-center gap-2 overflow-hidden rounded-full font-semibold text-white shadow-xl cursor-pointer disabled:opacity-60 ${
        fullWidth ? 'w-full' : ''
      } ${sizeClasses} ${className}`}
    >
      <span className="relative z-10 flex items-center gap-2">{children}</span>
      <div className="pointer-events-none absolute inset-0 -translate-x-full rounded-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />
    </motion.button>
  );
}
