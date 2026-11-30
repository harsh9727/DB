'use client';

import React from 'react';

export interface WoodenClipProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Realistic Wooden Clothespin / Peg holding a Polaroid on a Fairy Light wire
 * Faithfully mirrors the wooden clips seen in the user's reference photograph.
 */
export function WoodenClip({ className = '', size = 'md' }: WoodenClipProps) {
  const sizeClasses = {
    sm: 'h-7 w-3.5 sm:h-8 sm:w-4',
    md: 'h-8.5 w-4 sm:h-9.5 sm:w-4.5',
    lg: 'h-11 w-5 sm:h-12 sm:w-5.5',
  }[size];

  return (
    <div
      className={`pointer-events-none relative z-30 drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)] select-none ${sizeClasses} ${className}`}
    >
      <svg
        viewBox="0 0 20 45"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Natural birch / pine wood gradient with warm grain tones */}
          <linearGradient id="woodLeftGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#eed0a8" />
            <stop offset="30%" stopColor="#dab07b" />
            <stop offset="70%" stopColor="#bc8e57" />
            <stop offset="100%" stopColor="#8d6233" />
          </linearGradient>

          <linearGradient id="woodRightGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#dcb37f" />
            <stop offset="40%" stopColor="#f0d5af" />
            <stop offset="80%" stopColor="#c59862" />
            <stop offset="100%" stopColor="#8b5f31" />
          </linearGradient>

          {/* Galvanized metal coiled spring */}
          <linearGradient id="springGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f3f4f6" />
            <stop offset="35%" stopColor="#cbd5e1" />
            <stop offset="70%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
        </defs>

        {/* Left Wooden Leg */}
        <path
          d="M 5 2 L 8.5 2 L 7.5 17.5 L 9.5 23.5 L 7.5 43 L 4.5 43 L 5.5 23.5 L 3.5 17.5 Z"
          fill="url(#woodLeftGrad)"
          stroke="#714b22"
          strokeWidth="0.5"
        />

        {/* Right Wooden Leg */}
        <path
          d="M 11.5 2 L 15 2 L 16.5 17.5 L 14.5 23.5 L 15.5 43 L 12.5 43 L 11.5 23.5 L 13.5 17.5 Z"
          fill="url(#woodRightGrad)"
          stroke="#714b22"
          strokeWidth="0.5"
        />

        {/* Center Metal Spring Clamp Body */}
        <rect
          x="6.5"
          y="18"
          width="7"
          height="5.5"
          rx="1"
          fill="url(#springGrad)"
          stroke="#1e293b"
          strokeWidth="0.5"
        />

        {/* Spring Wire Coil Loops */}
        <path
          d="M 5.5 20.5 C 2.5 20.5 2.5 23 5.5 23"
          stroke="#475569"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 14.5 20.5 C 17.5 20.5 17.5 23 14.5 23"
          stroke="#475569"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Tiny center screw pin */}
        <circle cx="10" cy="20.7" r="1.1" fill="#334155" />
      </svg>
    </div>
  );
}
