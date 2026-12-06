'use client';

import React from 'react';
import Image from 'next/image';
import { SiteContentProvider } from '@/hooks/useSiteContent';
import { useStepNavigation } from '@/hooks/useStepNavigation';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import { FloatingHearts } from '@/components/animations/FloatingHearts';
import { ProgressIndicator } from '@/components/layout/ProgressIndicator';
import { StepTransition } from '@/components/layout/StepTransition';
import { PasswordScreen } from '@/features/secret-password';
import { WelcomeScreen } from '@/features/welcome';
import { CakeCuttingScreen } from '@/features/cake-cutting';
import { PuzzleGame } from '@/features/image-puzzle';
import { LoveQuizScreen } from '@/features/love-quiz';
import { OneSpecialGiftScreen } from '@/features/special-gift';
import { MemoriesScreen } from '@/features/memories';
import { FireworksCelebrationScreen } from '@/features/grand-finale';
import { VintageLetter } from '@/features/love-letter';
import { ThankYouScreen } from '@/features/thank-you';

interface BirthdayExperienceProps {
  initialContent?: SiteContentConfig;
}

/**
 * Top-level Birthday Surprise journey orchestrator rendering all 10 interactive steps
 * atop the unified Screen 1 burgundy theme, with live CMS syncing and session persistence.
 */
export function BirthdayExperience({ initialContent }: BirthdayExperienceProps) {
  const {
    content,
    activeSteps,
    currentStep,
    safeStepIndex,
    direction,
    unlockedSteps,
    hasNextStep,
    goToStep,
    handleNext,
    handleBack,
    handlePasswordSuccess,
  } = useStepNavigation(initialContent);

  return (
    <SiteContentProvider content={content}>
      <main className="relative h-[100dvh] min-h-[100svh] w-full max-w-[100vw] overflow-hidden bg-burgundy-velvet select-none">
        {/* Master Background Theme (Same romantic theme from Screen 1 across ALL screens) */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <Image
            src={content.general.media.passwordBackground}
            alt="Romantic Background"
            fill
            priority
            className="object-cover object-center opacity-25 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-burgundy-velvet via-burgundy-900/85 to-burgundy-950/90" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(244,63,94,0.18)_0%,_transparent_70%)]" />
        </div>

        {/* Ambient background particles matching Screen 1 theme */}
        <FloatingHearts />

        {/* Storytelling Progress Indicator (hidden on final Thank You screen) */}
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
            <WelcomeScreen onNext={handleNext} hasNextStep={hasNextStep} />
          )}

          {currentStep.id === 'cake' && (
            <CakeCuttingScreen onNext={handleNext} hasNextStep={hasNextStep} />
          )}

          {currentStep.id === 'puzzle' && (
            <PuzzleGame
              photoUrl={content.general.media.puzzlePhoto}
              backgroundUrl={content.general.media.puzzleBackground}
              onNext={handleNext}
              hasNextStep={hasNextStep}
            />
          )}

          {currentStep.id === 'quiz' && <LoveQuizScreen onNext={handleNext} />}

          {currentStep.id === 'gift' && (
            <OneSpecialGiftScreen onNext={handleNext} onBack={handleBack} />
          )}

          {currentStep.id === 'memories' && (
            <MemoriesScreen
              onNext={handleNext}
              onBack={handleBack}
              hasNextStep={hasNextStep}
            />
          )}

          {currentStep.id === 'fireworks' && (
            <FireworksCelebrationScreen onNext={handleNext} />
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
