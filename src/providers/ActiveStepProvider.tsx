'use client';

import React, { createContext, useContext } from 'react';
import type { StepId } from '@/types/birthday.types';

const ActiveStepIdContext = createContext<StepId | undefined>(undefined);

interface ActiveStepProviderProps {
  activeStepId: StepId | undefined;
  children: React.ReactNode;
}

/**
 * Broadcasts the live active step ID immediately across AnimatePresence exit transitions
 * so outgoing steps stop and reset audio at 0ms without waiting for exit animations.
 */
export function ActiveStepProvider({
  activeStepId,
  children,
}: ActiveStepProviderProps) {
  return (
    <ActiveStepIdContext.Provider value={activeStepId}>
      {children}
    </ActiveStepIdContext.Provider>
  );
}

/**
 * Returns the currently selected step ID (live even while an outgoing step animates out).
 */
export function useActiveStepId(): StepId | undefined {
  return useContext(ActiveStepIdContext);
}
