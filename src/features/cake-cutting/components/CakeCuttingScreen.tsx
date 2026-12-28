'use client';

import React, { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { AnimatePresence } from 'framer-motion';
import type { CakeCanvasProps, CakeStage } from './CakeCanvas';
import { CakeOverlayUI } from './CakeOverlayUI';
import { cakeAudio } from '../utils/cakeAudio';
import { CakeLoader } from './CakeLoader';
import { StepModal } from '@/components/ui/StepModal';

const Cupcake2DFallback = dynamic(
  () => import('./Cupcake2DFallback').then((mod) => mod.Cupcake2DFallback),
  { ssr: false, loading: () => null }
);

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
const CakeCanvas = dynamic<CakeCanvasProps>(
  () =>
    import('./CakeCanvas')
      .then((mod) => mod.CakeCanvas)
      .catch((err) => {
        console.warn('ChunkLoadError intercepted safely for CakeCanvas, falling back to 2D Cupcake:', err);
        return function CakeCanvasFallback(props: CakeCanvasProps) {
          return <Cupcake2DFallback {...props} />;
        };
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

  const handleLightCandles = useCallback(() => {
    cakeAudio.playCandleLighting().catch(() => {});
    setStage('LIT');
  }, []);

  const handleBlowCandles = useCallback(() => {
    cakeAudio.playCandleBlowing().catch(() => {});
    setStage('BLOWN');
  }, []);

  const handlePickUpKnife = useCallback(() => {
    setStage('KNIFE_READY');
  }, []);

  const handleCutComplete = useCallback(() => {
    setStage('CELEBRATION');
  }, []);

  const handleNextStep = useCallback(() => {
    if (hasNextStep && onNext) {
      onNext();
    } else {
      setShowNextModal(true);
    }
  }, [hasNextStep, onNext]);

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
      <StepModal
        isOpen={showNextModal}
        icon={
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-500/30 to-pink-400/20 shadow-lg shadow-rose-500/20 border border-rose-400/30 p-1">
            <Image
              src="/images/cupcake-transparent.png"
              alt="Birthday Cupcake"
              width={50}
              height={50}
              className="object-contain"
            />
          </div>
        }
        title="The Cupcake Is Cut! ❤️"
        description="Every wish you made today is cherished. The next surprise chapter is waiting to unfold with all our memories."
        actionLabel="Close & Relish the Moment ❤️"
        onClose={() => setShowNextModal(false)}
      />
    </div>
  );
}
