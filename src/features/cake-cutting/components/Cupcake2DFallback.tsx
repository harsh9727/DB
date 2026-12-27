'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { m } from 'framer-motion';
import type { CakeStage } from './CakeCanvas';

interface Cupcake2DFallbackProps {
  stage?: CakeStage;
  onCutComplete?: () => void;
  onKnifePickedUp?: () => void;
  onReady?: () => void;
}

/**
 * High-fidelity 2D interactive cupcake fallback when WebGL is unavailable or fails context creation.
 */
export function Cupcake2DFallback({
  stage = 'UNLIT',
  onCutComplete,
  onKnifePickedUp,
  onReady,
}: Cupcake2DFallbackProps) {
  const [dragProgress, setDragProgress] = useState(0);
  const isDraggingRef = useRef(false);
  const startYRef = useRef(0);
  const readyNotifiedRef = useRef(false);

  const notifyReady = useCallback(() => {
    if (readyNotifiedRef.current) return;
    readyNotifiedRef.current = true;
    onReady?.();
  }, [onReady]);

  useEffect(() => {
    const timer = window.setTimeout(notifyReady, 3000);
    return () => window.clearTimeout(timer);
  }, [notifyReady]);

  const isCut = stage === 'CUTTING' || stage === 'CELEBRATION' || dragProgress >= 1;
  const showKnife = stage === 'KNIFE_READY' || stage === 'CUTTING';

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!showKnife || isCut) return;
    isDraggingRef.current = true;
    startYRef.current = e.clientY;
    if (onKnifePickedUp) onKnifePickedUp();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || isCut) return;
    const dy = e.clientY - startYRef.current;
    const progress = Math.max(0, Math.min(1, dy / 180));
    setDragProgress(progress);
    if (progress >= 0.95 && onCutComplete) {
      isDraggingRef.current = false;
      onCutComplete();
    }
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
    if (dragProgress < 0.95) {
      setDragProgress(0);
    }
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative flex h-full w-full items-center justify-center select-none overflow-hidden touch-none"
    >
      {/* Plate & Ambient Glow */}
      <div className="relative flex flex-col items-center justify-center">
        <div className="absolute -bottom-8 h-16 sm:h-20 w-56 sm:w-72 rounded-full bg-rose-400/25 blur-2xl" />
        <div className="absolute -bottom-4 h-12 sm:h-14 w-52 sm:w-64 rounded-full bg-gradient-to-r from-rose-300/40 via-white/50 to-rose-300/40 border border-white/60 shadow-lg" />

        {/* Cupcake Container */}
        <div className="relative h-52 w-52 sm:h-72 sm:w-72">
          {!isCut ? (
            /* Whole Cupcake */
            <m.div
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="relative h-full w-full"
            >
              <Image
                src="/images/cupcake-transparent.png"
                alt="Birthday Cupcake"
                fill
                priority
                draggable={false}
                onLoad={notifyReady}
                onError={notifyReady}
                className="object-contain drop-shadow-[0_15px_30px_rgba(0,0,0,0.4)]"
              />
            </m.div>
          ) : (
            /* Cut Cupcake: Split into two halves sliding gracefully apart */
            <div className="relative h-full w-full flex items-center justify-center">
              {/* Left Half */}
              <m.div
                initial={{ x: 0 }}
                animate={{ x: -28, rotate: -3 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="relative h-full w-1/2 overflow-hidden"
              >
                <div className="relative h-full w-[200%]">
                  <Image
                    src="/images/cupcake-transparent.png"
                    alt="Cupcake Left Half"
                    fill
                    draggable={false}
                    className="object-contain object-left drop-shadow-[0_15px_30px_rgba(0,0,0,0.4)]"
                  />
                </div>
              </m.div>

              {/* Right Half */}
              <m.div
                initial={{ x: 0 }}
                animate={{ x: 28, rotate: 3 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="relative h-full w-1/2 overflow-hidden"
              >
                <div className="relative h-full w-[200%] -left-full">
                  <Image
                    src="/images/cupcake-transparent.png"
                    alt="Cupcake Right Half"
                    fill
                    draggable={false}
                    className="object-contain object-right drop-shadow-[0_15px_30px_rgba(0,0,0,0.4)]"
                  />
                </div>
              </m.div>
            </div>
          )}

          {/* Interactive Birthday Knife */}
          {showKnife && !isCut && (
            <m.div
              onPointerDown={handlePointerDown}
              style={{
                top: `${15 + dragProgress * 55}%`,
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
              whileHover={{ scale: 1.05 }}
              className="absolute z-30 cursor-grab active:cursor-grabbing w-40 sm:w-48 h-12"
            >
              <Image
                src="/images/knife-trimmed.png"
                alt="Cutting Knife"
                fill
                draggable={false}
                className="object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.6)]"
              />
            </m.div>
          )}
        </div>
      </div>
    </div>
  );
}
