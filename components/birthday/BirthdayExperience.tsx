'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import {
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
  type SiteContentConfig,
} from '@/lib/site-content-schema';
import type { StepDefinition } from './types';
import { SiteContentProvider } from './SiteContentContext';
import { StepTransition } from './StepTransition';
import { ProgressIndicator } from './ProgressIndicator';
import { FloatingHearts } from './FloatingHearts';
import { PasswordScreen } from './PasswordScreen';
import { WelcomeScreen } from './WelcomeScreen';
import { CakeCuttingScreen } from './cake/CakeCuttingScreen';
import { PuzzleGame } from './puzzle/PuzzleGame';
import { MemoriesScreen } from './memories/MemoriesScreen';
import { FireworksCelebrationScreen } from './fireworks/FireworksCelebrationScreen';
import { VintageLetter } from './letter/VintageLetter';
import { ThankYouScreen } from './thankyou/ThankYouScreen';
import { OneSpecialGiftScreen } from './gift/OneSpecialGiftScreen';
import { LoveQuizScreen } from './quiz/LoveQuizScreen';

interface BirthdayExperienceProps {
  initialContent?: SiteContentConfig;
}

export function BirthdayExperience({ initialContent }: BirthdayExperienceProps) {
  const [content, setContent] = useState<SiteContentConfig>(
    () => initialContent ?? DEFAULT_SITE_CONTENT
  );

  // Sync live CMS updates when returning to this tab after editing in /admin
  useEffect(() => {
    let active = true;
    const syncContent = async () => {
      try {
        const res = await fetch('/api/cms', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as { content?: Partial<SiteContentConfig> };
        if (active && data.content) {
          setContent(mergeSiteContent(data.content));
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

  // Dynamically derive active enabled steps in the exact admin-configured order
  const activeSteps: StepDefinition[] = useMemo(() => {
    const enabled = content.steps.filter((s) => s.enabled);
    const list = enabled.length > 0 ? enabled : content.steps;
    return list.map((s, idx) => ({
      id: s.id,
      index: idx,
      title: s.title,
      subtitle: s.subtitle,
      isUnlocked: idx === 0,
    }));
  }, [content.steps]);

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [direction, setDirection] = useState<number>(1);
  const [unlockedSteps, setUnlockedSteps] = useState<number[]>([0]);

  // Clamp currentStepIndex if steps were disabled/reordered
  const safeStepIndex = Math.min(currentStepIndex, Math.max(0, activeSteps.length - 1));
  const currentStep = activeSteps[safeStepIndex];

  // Restore step progress or handle ?step=<id> preview link from Admin Panel
  useEffect(() => {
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

      const savedIndex = sessionStorage.getItem('birthday_step_index');
      const savedUnlocked = sessionStorage.getItem('birthday_unlocked_steps');
      if (savedIndex !== null) {
        const parsed = parseInt(savedIndex, 10);
        if (!isNaN(parsed) && parsed >= 0 && parsed < activeSteps.length) {
          setCurrentStepIndex(parsed);
        }
      }
      if (savedUnlocked) {
        const parsedUnlocked = JSON.parse(savedUnlocked);
        if (Array.isArray(parsedUnlocked)) {
          setUnlockedSteps(parsedUnlocked);
        }
      }
    } catch {
      // Graceful fallback
    }
  }, [activeSteps]);

  // Persist step progress to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem('birthday_step_index', safeStepIndex.toString());
      sessionStorage.setItem('birthday_unlocked_steps', JSON.stringify(unlockedSteps));
    } catch {
      // Graceful fallback
    }
  }, [safeStepIndex, unlockedSteps]);

  const goToStep = (index: number) => {
    if (index >= 0 && index < activeSteps.length) {
      setDirection(index > safeStepIndex ? 1 : -1);
      setCurrentStepIndex(index);
      if (!unlockedSteps.includes(index)) {
        setUnlockedSteps((prev) => [...prev, index]);
      }
    }
  };

  const handlePasswordSuccess = () => {
    const nextIdx = activeSteps.length > 1 ? 1 : 0;
    setUnlockedSteps((prev) => (prev.includes(nextIdx) ? prev : [...prev, nextIdx]));
    setDirection(1);
    setCurrentStepIndex(nextIdx);
  };

  const handleNext = () => {
    if (safeStepIndex < activeSteps.length - 1) {
      goToStep(safeStepIndex + 1);
    }
  };

  const handleBack = () => {
    if (safeStepIndex > 0) {
      goToStep(safeStepIndex - 1);
    }
  };

  const hasNextStep = safeStepIndex < activeSteps.length - 1;

  return (
    <SiteContentProvider content={content}>
      <main className="relative h-screen w-screen overflow-hidden bg-burgundy-velvet select-none">
        {/* Master Background Theme (Same romantic theme from Screen 1 across ALL screens) */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <Image
            src={content.general.media.passwordBackground}
            alt="Romantic Background"
            fill
            priority
            className="object-cover object-center opacity-25 scale-105"
          />
          {/* Cinematic romantic gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-burgundy-velvet via-burgundy-900/85 to-burgundy-950/90" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(244,63,94,0.18)_0%,_transparent_70%)]" />
        </div>

        {/* Ambient background particles (hidden on peaceful final Thank You screen) */}
        {currentStep.id !== 'thankyou' && <FloatingHearts />}

        {/* Storytelling Progress Indicator (hidden on final Thank You screen: no header/navigation) */}
        {currentStep.id !== 'thankyou' && (
          <ProgressIndicator
            steps={activeSteps}
            currentIndex={safeStepIndex}
            onBack={handleBack}
            canGoBack={safeStepIndex > 0}
            unlockedSteps={unlockedSteps}
            onSelectStep={goToStep}
          />
        )}

        {/* Horizontal Step Transition Container */}
        <StepTransition stepKey={currentStep.id} direction={direction}>
          {currentStep.id === 'password' && (
            <PasswordScreen onSuccess={handlePasswordSuccess} />
          )}

          {currentStep.id === 'welcome' && (
            <WelcomeScreen
              onNext={handleNext}
              hasNextStep={hasNextStep}
            />
          )}

          {currentStep.id === 'cake' && (
            <CakeCuttingScreen
              onNext={handleNext}
              hasNextStep={hasNextStep}
            />
          )}

          {currentStep.id === 'puzzle' && (
            <PuzzleGame
              photoUrl={content.general.media.puzzlePhoto}
              backgroundUrl={content.general.media.puzzleBackground}
              onNext={handleNext}
              hasNextStep={hasNextStep}
            />
          )}

          {currentStep.id === 'quiz' && (
            <LoveQuizScreen
              onNext={handleNext}
            />
          )}

          {currentStep.id === 'gift' && (
            <OneSpecialGiftScreen
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep.id === 'memories' && (
            <MemoriesScreen
              onNext={handleNext}
              onBack={handleBack}
              hasNextStep={hasNextStep}
            />
          )}

          {currentStep.id === 'fireworks' && (
            <FireworksCelebrationScreen
              onNext={handleNext}
            />
          )}

          {currentStep.id === 'letter' && (
            <VintageLetter
              onNext={handleNext}
              onBack={handleBack}
              hasNextStep={hasNextStep}
            />
          )}

          {currentStep.id === 'thankyou' && <ThankYouScreen />}
        </StepTransition>
      </main>
    </SiteContentProvider>
  );
}
