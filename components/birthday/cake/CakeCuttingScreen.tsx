'use client';

import React, { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import confetti from 'canvas-confetti';
import { AnimatePresence } from 'framer-motion';
import type { CakeStage } from './CakeCanvas';
import { CakeOverlayUI } from './CakeOverlayUI';
import { cakeAudio } from './cakeAudio';
import { Cupcake2DFallback } from './Cupcake2DFallback';
import { CakeLoader } from './CakeLoader';

interface CanvasErrorBoundaryProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
}

interface CanvasErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends React.Component<CanvasErrorBoundaryProps, CanvasErrorBoundaryState> {
  constructor(props: CanvasErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn('WebGL/Canvas error intercepted safely by boundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// Dynamically import the 3D Canvas with ssr: false and chunk failure recovery.
// Loading UI is rendered continuously by CakeCuttingScreen until 3D textures finish loading.
const CakeCanvas = dynamic(
  () =>
    import('./CakeCanvas')
      .then((mod) => mod.CakeCanvas)
      .catch((err) => {
        console.warn('ChunkLoadError intercepted safely for CakeCanvas, falling back to 2D Cupcake:', err);
        return Cupcake2DFallback;
      }),
  {
    ssr: false,
    loading: () => null,
  }
);

interface CakeCuttingScreenProps {
  onNext?: () => void;
  hasNextStep?: boolean;
}

export function CakeCuttingScreen({ onNext, hasNextStep = false }: CakeCuttingScreenProps) {
  const [stage, setStage] = useState<CakeStage>('UNLIT');
  const [isCakeReady, setIsCakeReady] = useState(false);
  const [showNextModal, setShowNextModal] = useState(false);

  const handleCakeReady = useCallback(() => {
    setIsCakeReady(true);
  }, []);

  const handleLightCandles = () => {
    cakeAudio.playCandleLighting().catch(() => {});
    setStage('LIT');
  };

  const handleBlowCandles = () => {
    cakeAudio.playCandleBlowing().catch(() => {});
    setStage('BLOWN');
  };

  const handlePickUpKnife = () => {
    setStage('KNIFE_READY');
  };

  const handleCutComplete = () => {
    setStage('CELEBRATION');

    // Trigger celebratory confetti burst
    const end = Date.now() + 1500;
    const colors = ['#f43f5e', '#fb7185', '#ffe4e6', '#d4af37', '#ffffff'];

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 60,
        origin: { x: 0.1, y: 0.7 },
        colors,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 60,
        origin: { x: 0.9, y: 0.7 },
        colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  const handleNextStep = () => {
    if (hasNextStep && onNext) {
      onNext();
    } else {
      setShowNextModal(true);
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-burgundy-950 via-burgundy-900/90 to-burgundy-velvet select-none">
      {/* Cinematic ambient background glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(244,63,94,0.18)_0%,_transparent_70%)]" />

      {/* 3D Cake Canvas with Robust Fallback and Error Interception */}
      <CanvasErrorBoundary
        fallback={
          <Cupcake2DFallback
            stage={stage}
            onCutComplete={handleCutComplete}
            onKnifePickedUp={handlePickUpKnife}
            onReady={handleCakeReady}
          />
        }
      >
        <CakeCanvas
          stage={stage}
          onCutComplete={handleCutComplete}
          onKnifePickedUp={handlePickUpKnife}
          onReady={handleCakeReady}
        />
      </CanvasErrorBoundary>

      {/* Cake Loader shown with message text until cupcake scene & textures finish loading */}
      <AnimatePresence>
        {!isCakeReady && <CakeLoader key="cake-loader" />}
      </AnimatePresence>

      {/* Interactive UI Overlays (revealed once cupcake finishes loading) */}
      {isCakeReady && (
        <CakeOverlayUI
          stage={stage}
          onLightCandles={handleLightCandles}
          onBlowCandles={handleBlowCandles}
          onPickUpKnife={handlePickUpKnife}
          onCutCake={handleCutComplete}
          onNextStep={handleNextStep}
          hasNextStep={hasNextStep}
        />
      )}

      {/* Celebration Modal if no further step is defined yet */}
      {showNextModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="glass-romantic-card relative max-w-md w-full rounded-3xl p-6 sm:p-8 text-center shadow-2xl border border-rose-400/40">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-500/30 to-pink-400/20 shadow-lg shadow-rose-500/20 border border-rose-400/30 p-1">
              <Image
                src="/images/cupcake-transparent.png"
                alt="Birthday Cupcake"
                width={50}
                height={50}
                className="object-contain"
              />
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-cream-50 mb-2">
              The Cupcake Is Cut! ❤️
            </h3>
            <p className="text-sm text-rose-100/80 leading-relaxed mb-6 font-light">
              Every wish you made today is cherished. The next surprise chapter is waiting to unfold with all our memories.
            </p>
            <button
              onClick={() => setShowNextModal(false)}
              className="btn-romantic w-full rounded-2xl py-3 text-sm font-semibold text-white shadow-lg cursor-pointer"
            >
              Close & Relish the Moment ❤️
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
