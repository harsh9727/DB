'use client';

import React from 'react';
import { MemoriesWall } from './MemoriesWall';

interface MemoriesScreenProps {
  onNext?: () => void;
  onBack?: () => void;
  hasNextStep?: boolean;
}

/**
 * STEP 05 – MEMORIES WITH YOU ❤️
 * Fairy Lights & Hanging Polaroid Photo Wall Experience
 * 
 * Recreates the full-screen romantic memory wall from the user's reference photograph.
 */
export function MemoriesScreen({ onNext, onBack }: MemoriesScreenProps) {
  const handleContinue = () => {
    if (onNext) {
      onNext();
    }
  };

  return (
    <div className="relative h-full w-full select-none overflow-hidden">
      <MemoriesWall
        onContinue={handleContinue}
        onBack={onBack}
      />
    </div>
  );
}
