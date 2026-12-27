'use client';

import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
  type SiteContentConfig,
} from '@/lib/cms/siteContentSchema';
import type { StepDefinition } from '@/types/birthday.types';

const STORAGE_STEP_KEY = 'birthday_step_index';
const STORAGE_UNLOCKED_KEY = 'birthday_unlocked_steps';
const LOCKED_FEEDBACK_MESSAGE =
  'Complete this step first to unlock the next surprise. ❤️';

function buildContiguousRange(highestIndex: number): number[] {
  const safeMax = Math.max(0, highestIndex);
  const result: number[] = [];
  for (let i = 0; i <= safeMax; i += 1) {
    result.push(i);
  }
  return result;
}

function computeContiguousHighestUnlocked(raw: unknown, maxIndex: number): number {
  if (!Array.isArray(raw)) return 0;
  const validIndices = new Set<number>();
  for (const item of raw) {
    if (
      typeof item === 'number' &&
      Number.isInteger(item) &&
      item >= 0 &&
      item <= maxIndex
    ) {
      validIndices.add(item);
    }
  }
  let highest = 0;
  while (highest + 1 <= maxIndex && validIndices.has(highest + 1)) {
    highest += 1;
  }
  return highest;
}

function resolveStepIndexFromParam(
  stepParam: string | null,
  steps: StepDefinition[]
): number {
  if (!stepParam) return -1;
  const trimmed = stepParam.trim();
  if (!trimmed) return -1;

  const byId = steps.findIndex((s) => s.id === trimmed);
  if (byId !== -1) return byId;

  if (/^\d+$/.test(trimmed)) {
    const oneBased = parseInt(trimmed, 10);
    const zeroBased = oneBased - 1;
    if (zeroBased >= 0 && zeroBased < steps.length) {
      return zeroBased;
    }
  }

  return -1;
}

function syncBrowserUrl(
  step: StepDefinition | undefined,
  stepIndex: number,
  mode: 'push' | 'replace'
) {
  if (typeof window === 'undefined' || !step) return;
  try {
    const url = new URL(window.location.href);
    if (stepIndex <= 0) {
      url.searchParams.delete('step');
    } else {
      url.searchParams.set('step', step.id);
    }
    const existingState =
      window.history.state && typeof window.history.state === 'object'
        ? (window.history.state as Record<string, unknown>)
        : {};
    const nextState = {
      ...existingState,
      birthdayStepIndex: stepIndex,
      birthdayStepId: step.id,
    };
    if (mode === 'push') {
      window.history.pushState(nextState, '', `${url.pathname}${url.search}${url.hash}`);
    } else {
      window.history.replaceState(nextState, '', `${url.pathname}${url.search}${url.hash}`);
    }
  } catch {
    // Graceful fallback if history API is unavailable
  }
}

/**
 * Centralized hook managing live CMS syncing, step enablement/ordering,
 * strict sequential navigation guards, URL deep-link validation, history checks,
 * and session persistence.
 */
export function useStepNavigation(initialContent?: SiteContentConfig) {
  const initialMergedContent = useMemo(
    () => (initialContent ? mergeSiteContent(initialContent) : DEFAULT_SITE_CONTENT),
    [initialContent]
  );
  const [content, setContent] = useState<SiteContentConfig>(initialMergedContent);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [highestUnlockedIndex, setHighestUnlockedIndex] = useState(0);
  const [direction, setDirection] = useState<number>(1);
  const [lockedFeedback, setLockedFeedback] = useState<string | null>(null);
  const [lockedAttemptId, setLockedAttemptId] = useState(0);
  const [hasRestored, setHasRestored] = useState(false);

  const hasRestoredRef = useRef(false);
  const feedbackTimerRef = useRef<number | null>(null);
  const lastSyncAtRef = useRef(0);
  const lastSnapshotRef = useRef<string>(JSON.stringify(initialMergedContent));

  // Sync live CMS updates when returning to this tab after editing in /admin (throttled & equality-checked)
  useEffect(() => {
    let active = true;
    const syncContent = async () => {
      const now = Date.now();
      if (now - lastSyncAtRef.current < 15000) return;
      lastSyncAtRef.current = now;
      try {
        const res = await fetch('/api/cms', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as { content?: Partial<SiteContentConfig> };
        if (active && data.content) {
          const merged = mergeSiteContent(data.content);
          const nextSnapshot = JSON.stringify(merged);
          if (nextSnapshot !== lastSnapshotRef.current) {
            lastSnapshotRef.current = nextSnapshot;
            setContent(merged);
          }
        }
      } catch {
        // Keep current content on network error
      }
    };

    const handleFocus = () => {
      syncContent().catch(() => {});
    };

    window.addEventListener('focus', handleFocus);
    return () => {
      active = false;
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const activeSteps: StepDefinition[] = useMemo(() => {
    const enabled = content.steps.filter((s) => s.enabled);
    const list = enabled.length > 0 ? enabled : content.steps;
    return list.map((s, idx) => ({
      id: s.id,
      index: idx,
      title: s.title,
      subtitle: s.subtitle,
      isUnlocked: idx === 0,
      music: s.music,
    }));
  }, [content.steps]);

  const safeStepIndex = Math.min(currentStepIndex, Math.max(0, activeSteps.length - 1));
  const currentStep = activeSteps[safeStepIndex];

  const navigationMode = content.navigationMode ?? 'sequential';

  const effectiveHighestUnlocked = useMemo(() => {
    const maxIdx = Math.max(0, activeSteps.length - 1);
    if (navigationMode === 'always-free') {
      return maxIdx;
    }
    if (navigationMode === 'after-password') {
      const hasPasswordStep = activeSteps.some((s) => s.id === 'password');
      const hasPassedPassword =
        !hasPasswordStep || highestUnlockedIndex > 0 || safeStepIndex > 0;
      if (hasPassedPassword) {
        return maxIdx;
      }
    }
    return Math.min(highestUnlockedIndex, maxIdx);
  }, [navigationMode, activeSteps, highestUnlockedIndex, safeStepIndex]);

  const effectiveUnlockedSteps = useMemo(
    () => buildContiguousRange(effectiveHighestUnlocked),
    [effectiveHighestUnlocked]
  );

  const completedSteps = useMemo(
    () =>
      effectiveHighestUnlocked > 0
        ? buildContiguousRange(effectiveHighestUnlocked - 1)
        : [],
    [effectiveHighestUnlocked]
  );

  const lockedSteps = useMemo(() => {
    const result: number[] = [];
    for (let i = effectiveHighestUnlocked + 1; i < activeSteps.length; i += 1) {
      result.push(i);
    }
    return result;
  }, [effectiveHighestUnlocked, activeSteps.length]);

  const safeStepIndexRef = useRef(safeStepIndex);
  safeStepIndexRef.current = safeStepIndex;

  const effectiveHighestUnlockedRef = useRef(effectiveHighestUnlocked);
  effectiveHighestUnlockedRef.current = effectiveHighestUnlocked;

  const activeStepsRef = useRef(activeSteps);
  activeStepsRef.current = activeSteps;

  const navigationModeRef = useRef(navigationMode);
  navigationModeRef.current = navigationMode;

  const triggerLockedFeedback = useCallback(() => {
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    setLockedFeedback(LOCKED_FEEDBACK_MESSAGE);
    setLockedAttemptId((prev) => prev + 1);
    feedbackTimerRef.current = window.setTimeout(() => {
      setLockedFeedback(null);
      feedbackTimerRef.current = null;
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = null;
      }
    };
  }, []);

  // Restore step progress once on mount, validate ?step= against unlocked range, and guard tampering
  useEffect(() => {
    if (hasRestoredRef.current) return;
    hasRestoredRef.current = true;

    const maxIdx = Math.max(0, activeSteps.length - 1);
    const mode = content.navigationMode ?? 'sequential';
    let restoredHighest = 0;
    let restoredStep = 0;

    try {
      const savedUnlocked = sessionStorage.getItem(STORAGE_UNLOCKED_KEY);
      if (savedUnlocked) {
        const parsedUnlocked: unknown = JSON.parse(savedUnlocked);
        restoredHighest = computeContiguousHighestUnlocked(parsedUnlocked, maxIdx);
      }

      const savedIndex = sessionStorage.getItem(STORAGE_STEP_KEY);
      if (savedIndex !== null) {
        const parsedStep = parseInt(savedIndex, 10);
        if (!isNaN(parsedStep) && parsedStep >= 0 && parsedStep <= maxIdx) {
          restoredStep = Math.min(parsedStep, restoredHighest);
        }
      }

      const effectiveAllowedMax =
        mode === 'always-free'
          ? maxIdx
          : mode === 'after-password' &&
            (!activeSteps.some((s) => s.id === 'password') || restoredHighest > 0)
          ? maxIdx
          : restoredHighest;

      const params = new URLSearchParams(window.location.search);
      const stepParam = params.get('step');
      if (stepParam !== null) {
        const requestedIndex = resolveStepIndexFromParam(stepParam, activeSteps);
        if (requestedIndex !== -1 && requestedIndex <= effectiveAllowedMax) {
          restoredStep = requestedIndex;
          syncBrowserUrl(activeSteps[restoredStep], restoredStep, 'replace');
        } else {
          // Redirect unauthorized/locked ?step= URL back to the highest unlocked step
          restoredStep = effectiveAllowedMax;
          syncBrowserUrl(activeSteps[restoredStep], restoredStep, 'replace');
          if (requestedIndex > effectiveAllowedMax || requestedIndex === -1) {
            triggerLockedFeedback();
          }
        }
      } else {
        syncBrowserUrl(activeSteps[restoredStep], restoredStep, 'replace');
      }
    } catch {
      restoredHighest = 0;
      restoredStep = 0;
    }

    setHighestUnlockedIndex(restoredHighest);
    setCurrentStepIndex(restoredStep);
    setHasRestored(true);
  }, [activeSteps, content.navigationMode, triggerLockedFeedback]);

  // Persist validated contiguous progress to sessionStorage after initial restore commits
  useEffect(() => {
    if (!hasRestored) return;
    try {
      sessionStorage.setItem(STORAGE_STEP_KEY, safeStepIndex.toString());
      sessionStorage.setItem(
        STORAGE_UNLOCKED_KEY,
        JSON.stringify(buildContiguousRange(highestUnlockedIndex))
      );
    } catch {
      // Graceful fallback
    }
  }, [hasRestored, safeStepIndex, highestUnlockedIndex]);

  // Enforce sequential navigation guard on browser Back/Forward history navigation (popstate)
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const steps = activeStepsRef.current;
      const allowedMax = effectiveHighestUnlockedRef.current;
      const current = safeStepIndexRef.current;

      const params = new URLSearchParams(window.location.search);
      const stepParam = params.get('step');
      let requestedIndex = resolveStepIndexFromParam(stepParam, steps);

      if (requestedIndex === -1) {
        const stateObj =
          event.state && typeof event.state === 'object'
            ? (event.state as Record<string, unknown>)
            : null;
        if (stateObj && typeof stateObj.birthdayStepIndex === 'number') {
          requestedIndex = stateObj.birthdayStepIndex;
        } else if (stepParam === null) {
          requestedIndex = 0;
        }
      }

      if (requestedIndex < 0 || requestedIndex >= steps.length) {
        requestedIndex = 0;
      }

      if (requestedIndex > allowedMax) {
        const fallbackStep = Math.min(current, allowedMax);
        syncBrowserUrl(steps[fallbackStep], fallbackStep, 'replace');
        setCurrentStepIndex(fallbackStep);
        triggerLockedFeedback();
        return;
      }

      setDirection(requestedIndex >= current ? 1 : -1);
      setCurrentStepIndex(requestedIndex);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [triggerLockedFeedback]);

  const isStepUnlocked = useCallback(
    (index: number): boolean =>
      index >= 0 &&
      index < activeSteps.length &&
      index <= effectiveHighestUnlocked,
    [activeSteps.length, effectiveHighestUnlocked]
  );

  // Navigate ONLY to steps already unlocked (used by progress dots, Back button, direct callbacks)
  const goToStep = useCallback(
    (index: number) => {
      const steps = activeStepsRef.current;
      if (index < 0 || index >= steps.length) return;

      const allowedMax = effectiveHighestUnlockedRef.current;
      if (index > allowedMax) {
        triggerLockedFeedback();
        return;
      }

      const current = safeStepIndexRef.current;
      if (index === current) return;

      setDirection(index > current ? 1 : -1);
      setCurrentStepIndex(index);
      syncBrowserUrl(steps[index], index, 'push');
    },
    [triggerLockedFeedback]
  );

  // Unlock ONLY Step 02 (index 1) once Step 01 password verification succeeds
  const handlePasswordSuccess = useCallback(() => {
    const steps = activeStepsRef.current;
    const nextIdx = steps.length > 1 ? 1 : 0;

    setHighestUnlockedIndex((prev) => Math.max(prev, nextIdx));
    setDirection(1);
    setCurrentStepIndex(nextIdx);
    syncBrowserUrl(steps[nextIdx], nextIdx, 'push');
  }, []);

  // Advance by strictly +1 from the currently rendered step (never skipping intermediate steps)
  const handleNext = useCallback(() => {
    const steps = activeStepsRef.current;
    const current = safeStepIndexRef.current;
    if (current >= steps.length - 1) return;

    const nextIdx = current + 1;
    setHighestUnlockedIndex((prev) => Math.max(prev, nextIdx));
    setDirection(1);
    setCurrentStepIndex(nextIdx);
    syncBrowserUrl(steps[nextIdx], nextIdx, 'push');
  }, []);

  const handleBack = useCallback(() => {
    const current = safeStepIndexRef.current;
    if (current > 0) {
      goToStep(current - 1);
    }
  }, [goToStep]);

  return {
    content,
    activeSteps,
    currentStep,
    safeStepIndex,
    highestUnlockedIndex: effectiveHighestUnlocked,
    direction,
    unlockedSteps: effectiveUnlockedSteps,
    completedSteps,
    lockedSteps,
    lockedFeedback,
    lockedAttemptId,
    isStepUnlocked,
    triggerLockedFeedback,
    hasNextStep: safeStepIndex < activeSteps.length - 1,
    goToStep,
    handleNext,
    handleBack,
    handlePasswordSuccess,
  };
}
