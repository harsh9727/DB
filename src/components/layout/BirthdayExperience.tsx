'use client';

import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { LazyMotion, domAnimation } from 'framer-motion';
import { ContentProtectionProvider } from '@/components/security/ContentProtectionProvider';
import { SiteContentProvider } from '@/hooks/useSiteContent';
import { ActiveStepProvider } from '@/providers/ActiveStepProvider';
import { useStepNavigation } from '@/hooks/useStepNavigation';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import { resolveSafeMediaUrl } from '@/lib/media/mediaTypes';
import type { StepId } from '@/types/birthday.types';
import { FloatingHearts } from '@/components/animations/FloatingHearts';
import { ProgressIndicator } from '@/components/layout/ProgressIndicator';
import { StepTransition } from '@/components/layout/StepTransition';
import { PasswordScreen } from '@/features/secret-password';

const StepMusicPlayer = dynamic(
  () => import('@/components/layout/StepMusicPlayer').then((m) => m.StepMusicPlayer),
  { ssr: false, loading: () => null }
);

const loadWelcomeScreen = () =>
  import('@/features/welcome').then((m) => m.WelcomeScreen);
const loadCakeCuttingScreen = () =>
  import('@/features/cake-cutting').then((m) => m.CakeCuttingScreen);
const loadPuzzleGame = () =>
  import('@/features/image-puzzle').then((m) => m.PuzzleGame);
const loadLoveQuizScreen = () =>
  import('@/features/love-quiz').then((m) => m.LoveQuizScreen);
const loadOneSpecialGiftScreen = () =>
  import('@/features/special-gift').then((m) => m.OneSpecialGiftScreen);
const loadMemoriesScreen = () =>
  import('@/features/memories').then((m) => m.MemoriesScreen);
const loadFireworksCelebrationScreen = () =>
  import('@/features/grand-finale').then((m) => m.FireworksCelebrationScreen);
const loadVintageLetter = () =>
  import('@/features/love-letter').then((m) => m.VintageLetter);
const loadThankYouScreen = () =>
  import('@/features/thank-you').then((m) => m.ThankYouScreen);

const WelcomeScreen = dynamic(loadWelcomeScreen, { loading: () => null });
const CakeCuttingScreen = dynamic(loadCakeCuttingScreen, { loading: () => null });
const PuzzleGame = dynamic(loadPuzzleGame, { loading: () => null });
const LoveQuizScreen = dynamic(loadLoveQuizScreen, { loading: () => null });
const OneSpecialGiftScreen = dynamic(loadOneSpecialGiftScreen, { loading: () => null });
const MemoriesScreen = dynamic(loadMemoriesScreen, { loading: () => null });
const FireworksCelebrationScreen = dynamic(loadFireworksCelebrationScreen, {
  loading: () => null,
});
const VintageLetter = dynamic(loadVintageLetter, { loading: () => null });
const ThankYouScreen = dynamic(loadThankYouScreen, { loading: () => null });

const NEXT_STEP_PRELOADERS: Partial<Record<StepId, () => Promise<unknown>>> = {
  welcome: loadWelcomeScreen,
  cake: loadCakeCuttingScreen,
  puzzle: loadPuzzleGame,
  quiz: loadLoveQuizScreen,
  gift: loadOneSpecialGiftScreen,
  memories: loadMemoriesScreen,
  fireworks: loadFireworksCelebrationScreen,
  letter: loadVintageLetter,
  thankyou: loadThankYouScreen,
};

interface BirthdayExperienceProps {
  initialContent: SiteContentConfig;
}

/**
 * Top-level Birthday Surprise journey orchestrator rendering all 10 interactive steps
 * atop the unified Screen 1 burgundy theme, loading heavy step modules on demand.
 */
export function BirthdayExperience({ initialContent }: BirthdayExperienceProps) {
  const {
    content,
    activeSteps,
    currentStep,
    safeStepIndex,
    highestUnlockedIndex,
    direction,
    unlockedSteps,
    completedSteps,
    lockedFeedback,
    lockedAttemptId,
    triggerLockedFeedback,
    hasNextStep,
    goToStep,
    handleNext,
    handleBack,
    handlePasswordSuccess,
  } = useStepNavigation(initialContent);

  // Idle-prefetch only the immediate next step chunk so navigation feels instant
  // without downloading unrelated heavy 3D/canvas bundles on Step 01.
  useEffect(() => {
    const nextStep = activeSteps[safeStepIndex + 1];
    if (!nextStep) return;
    const preloader = NEXT_STEP_PRELOADERS[nextStep.id];
    if (!preloader) return;

    const timer = window.setTimeout(() => {
      preloader().catch(() => {});
    }, 850);

    return () => window.clearTimeout(timer);
  }, [activeSteps, safeStepIndex]);

  return (
    <LazyMotion features={domAnimation} strict>
      <SiteContentProvider content={content}>
      <ContentProtectionProvider initialPrivacyEnabled={content.privacyShieldEnabled ?? true}>
      <ActiveStepProvider activeStepId={currentStep?.id}>
      <main className="protected-journey-root relative h-[100dvh] min-h-[100svh] w-full max-w-[100vw] overflow-hidden bg-burgundy-velvet">
        {/* Master Background Theme (Same romantic theme from Screen 1 across ALL screens) */}
        <div
          data-protected-media="true"
          className="protected-media pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <Image
            src={content.general.media.passwordBackground}
            alt="Romantic Background"
            fill
            priority
            sizes="100vw"
            draggable={false}
            className="object-cover object-center opacity-25 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-burgundy-velvet via-burgundy-900/85 to-burgundy-950/90" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(244,63,94,0.18)_0%,_transparent_70%)]" />
        </div>

        {/* Ambient background particles matching Screen 1 theme */}
        <FloatingHearts />

        {/* Storytelling Progress Indicator (hidden on final Thank You screen) */}
        {currentStep && currentStep.id !== 'thankyou' && (
          <ProgressIndicator
            steps={activeSteps}
            currentIndex={safeStepIndex}
            highestUnlockedIndex={highestUnlockedIndex}
            onBack={handleBack}
            canGoBack={safeStepIndex > 0}
            unlockedSteps={unlockedSteps}
            completedSteps={completedSteps}
            onSelectStep={goToStep}
            onLockedAttempt={triggerLockedFeedback}
            lockedFeedback={lockedFeedback}
            lockedAttemptId={lockedAttemptId}
          />
        )}

        {/* Per-screen Background Music Controller (loaded only when current step has valid music) */}
        {currentStep && resolveSafeMediaUrl(currentStep.music, '') && (
          <StepMusicPlayer
            activeStepId={currentStep.id}
            musicUrl={currentStep.music}
          />
        )}

        {/* Horizontal Step Transition Container */}
        {currentStep && (
          <StepTransition stepKey={currentStep.id} direction={direction}>
          {currentStep.id === 'password' && (
            <PasswordScreen onSuccess={handlePasswordSuccess} />
          )}

          {currentStep.id === 'welcome' && (
            <WelcomeScreen
              onNext={handleNext}
              hasNextStep={hasNextStep}
              hasStepMusic={Boolean(resolveSafeMediaUrl(currentStep.music, ''))}
            />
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
            <OneSpecialGiftScreen onNext={handleNext} />
          )}

          {currentStep.id === 'memories' && (
            <MemoriesScreen
              onNext={handleNext}
              hasNextStep={hasNextStep}
            />
          )}

          {currentStep.id === 'fireworks' && (
            <FireworksCelebrationScreen onNext={handleNext} />
          )}

          {currentStep.id === 'letter' && (
            <VintageLetter
              onNext={handleNext}
              hasNextStep={hasNextStep}
            />
          )}

          {currentStep.id === 'thankyou' && <ThankYouScreen />}
        </StepTransition>
        )}
      </main>
      </ActiveStepProvider>
      </ContentProtectionProvider>
    </SiteContentProvider>
    </LazyMotion>
  );
}
