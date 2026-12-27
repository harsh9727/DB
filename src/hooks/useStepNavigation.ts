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

/**
 * Centralized hook managing live CMS syncing, step enablement/ordering,
 * deep-link step preview (`?step=<id>`), unlock gating, and session persistence.
 */
export function useStepNavigation(initialContent?: SiteContentConfig) {
  const initialMergedContent = useMemo(
    () => (initialContent ? mergeSiteContent(initialContent) : DEFAULT_SITE_CONTENT),
    [initialContent]
  );
  const [content, setContent] = useState<SiteContentConfig>(initialMergedContent);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [direction, setDirection] = useState<number>(1);
  const [unlockedSteps, setUnlockedSteps] = useState<number[]>([0]);
  const hasRestoredRef = useRef(false);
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

  const navigationMode = content.navigationMode ?? 'after-password';
  const effectiveUnlockedSteps = useMemo(() => {
    if (navigationMode === 'always-free') {
      return activeSteps.map((_, idx) => idx);
    }
    if (navigationMode === 'after-password') {
      const hasPasswordStep = activeSteps.some((s) => s.id === 'password');
      const hasPassedPassword = !hasPasswordStep || unlockedSteps.some((idx) => idx > 0) || safeStepIndex > 0;
      if (hasPassedPassword) {
        return activeSteps.map((_, idx) => idx);
      }
    }
    return unlockedSteps;
  }, [navigationMode, activeSteps, unlockedSteps, safeStepIndex]);

  // Restore step progress or handle ?step=<id> preview link once on mount
  useEffect(() => {
    if (hasRestoredRef.current) return;
    hasRestoredRef.current = true;
    try {
      const params = new URLSearchParams(window.location.search);
      const previewStepId = params.get('step');
      if (previewStepId) {
        const targetIndex = activeSteps.findIndex((s) => s.id === previewStepId);
        if (targetIndex !== -1) {
          setCurrentStepIndex(targetIndex);
          setUnlockedSteps((prev) =>
            prev.includes(targetIndex) ? prev : [...prev, targetIndex]
          );
          return;
        }
      }

      const savedIndex = sessionStorage.getItem(STORAGE_STEP_KEY);
      const savedUnlocked = sessionStorage.getItem(STORAGE_UNLOCKED_KEY);
      if (savedIndex !== null) {
        const parsed = parseInt(savedIndex, 10);
        if (!isNaN(parsed) && parsed >= 0 && parsed < activeSteps.length) {
          setCurrentStepIndex(parsed);
        }
      }
      if (savedUnlocked) {
        const parsedUnlocked: unknown = JSON.parse(savedUnlocked);
        if (Array.isArray(parsedUnlocked)) {
          setUnlockedSteps(
            parsedUnlocked.filter((item): item is number => typeof item === 'number')
          );
        }
      }
    } catch {
      // Graceful fallback
    }
  }, [activeSteps]);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_STEP_KEY, safeStepIndex.toString());
      sessionStorage.setItem(STORAGE_UNLOCKED_KEY, JSON.stringify(unlockedSteps));
    } catch {
      // Graceful fallback
    }
  }, [safeStepIndex, unlockedSteps]);

  const safeStepIndexRef = useRef(safeStepIndex);
  safeStepIndexRef.current = safeStepIndex;

  const goToStep = useCallback(
    (index: number) => {
      if (index < 0 || index >= activeSteps.length) return;
      setDirection(index > safeStepIndexRef.current ? 1 : -1);
      setCurrentStepIndex(index);
      setUnlockedSteps((prev) => (prev.includes(index) ? prev : [...prev, index]));
    },
    [activeSteps.length]
  );

  const handlePasswordSuccess = useCallback(() => {
    const nextIdx = activeSteps.length > 1 ? 1 : 0;
    setUnlockedSteps((prev) => (prev.includes(nextIdx) ? prev : [...prev, nextIdx]));
    setDirection(1);
    setCurrentStepIndex(nextIdx);
  }, [activeSteps.length]);

  const handleNext = useCallback(() => {
    const current = safeStepIndexRef.current;
    if (current < activeSteps.length - 1) {
      goToStep(current + 1);
    }
  }, [activeSteps.length, goToStep]);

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
    direction,
    unlockedSteps: effectiveUnlockedSteps,
    hasNextStep: safeStepIndex < activeSteps.length - 1,
    goToStep,
    handleNext,
    handleBack,
    handlePasswordSuccess,
  };
}
