'use client';

import React from 'react';
import { VintageLetter } from './VintageLetter';

interface LetterGatewayScreenProps {
  onNext?: () => void;
  onBack?: () => void;
}

/**
 * Wrapper entry for STEP 06: A Letter From My Heart 💌
 */
export function LetterGatewayScreen({ onNext }: LetterGatewayScreenProps) {
  return (
    <VintageLetter
      onNext={onNext ?? (() => {})}
    />
  );
}
