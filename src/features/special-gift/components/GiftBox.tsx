'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import type { GiftStage } from '../constants/giftContent';
import { GiftLoader } from './GiftLoader';

interface GiftBoxProps {
  stage: GiftStage;
  onTapGift: () => void;
  reducedMotion?: boolean;
}

const GiftBoxCanvas = dynamic(
  () => import('./GiftBoxCanvas').then((mod) => mod.GiftBoxCanvas),
  {
    ssr: false,
    loading: () => <GiftLoader />,
  }
);

const GiftBoxCssFallback = dynamic(
  () => import('./GiftBoxCssFallback').then((mod) => mod.GiftBoxCssFallback),
  {
    ssr: false,
    loading: () => <GiftLoader />,
  }
);

/**
 * Interactive 3D Luxury Blush-Pink Gift Box.
 * Uses a photorealistic Three.js studio linen & satin 3D model (`GiftBoxCanvas`),
 * lazily loading the CSS 3D fallback only when WebGL is unavailable.
 */
export function GiftBox({ stage, onTapGift, reducedMotion = false }: GiftBoxProps) {
  const [useCssFallback, setUseCssFallback] = useState(false);

  if (useCssFallback) {
    return (
      <GiftBoxCssFallback
        stage={stage}
        onTapGift={onTapGift}
        reducedMotion={reducedMotion}
      />
    );
  }

  return (
    <GiftBoxCanvas
      stage={stage}
      onTapGift={onTapGift}
      reducedMotion={reducedMotion}
      onWebGLError={() => setUseCssFallback(true)}
    />
  );
}
