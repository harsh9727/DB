'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { STEP_DEFINITIONS } from './config';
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
import { OneSpecialGiftScreen } from './gift/OneSpecialGiftScreen';
import { LoveQuizScreen } from './quiz/LoveQuizScreen';
import { BIRTHDAY_CONFIG } from './config';

export function BirthdayExperience() {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [direction, setDirection] = useState<number>(1);
  const [unlockedSteps, setUnlockedSteps] = useState<number[]>([0]);

  // Restore step progress on page refresh from sessionStorage
  React.useEffect(() => {
    try {
      const savedIndex = sessionStorage.getItem('birthday_step_index');
      const savedUnlocked = sessionStorage.getItem('birthday_unlocked_steps');
      if (savedIndex !== null) {
        const parsed = parseInt(savedIndex, 10);
        if (!isNaN(parsed) && parsed >= 0 && parsed < STEP_DEFINITIONS.length) {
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
  }, []);

  // Persist step progress to sessionStorage
  React.useEffect(() => {
    try {
      sessionStorage.setItem('birthday_step_index', currentStepIndex.toString());
      sessionStorage.setItem('birthday_unlocked_steps', JSON.stringify(unlockedSteps));
    } catch {
      // Graceful fallback
    }
  }, [currentStepIndex, unlockedSteps]);

  const currentStep = STEP_DEFINITIONS[currentStepIndex];

  const goToStep = (index: number) => {
    if (index >= 0 && index < STEP_DEFINITIONS.length) {
      setDirection(index > currentStepIndex ? 1 : -1);
      setCurrentStepIndex(index);
      if (!unlockedSteps.includes(index)) {
        setUnlockedSteps((prev) => [...prev, index]);
      }
    }
  };

  const handlePasswordSuccess = () => {
    // Unlock step 2 and transition forward
    setUnlockedSteps((prev) => (prev.includes(1) ? prev : [...prev, 1]));
    setDirection(1);
    setCurrentStepIndex(1);
  };

  const handleNext = () => {
    if (currentStepIndex < STEP_DEFINITIONS.length - 1) {
      goToStep(currentStepIndex + 1);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      goToStep(currentStepIndex - 1);
    }
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-burgundy-velvet select-none">
      {/* Master Background Theme (Same romantic theme from Screen 1 across ALL screens) */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <Image
          src={BIRTHDAY_CONFIG.media.passwordBackground}
          alt="Romantic Background"
          fill
          priority
          className="object-cover object-center opacity-25 scale-105"
        />
        {/* Cinematic romantic gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-burgundy-velvet via-burgundy-900/85 to-burgundy-950/90" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(244,63,94,0.18)_0%,_transparent_70%)]" />
      </div>

      {/* Ambient background particles (hearts & sparkles) */}
      <FloatingHearts />

      {/* Storytelling Progress Indicator */}
      <ProgressIndicator
        steps={STEP_DEFINITIONS}
        currentIndex={currentStepIndex}
        onBack={handleBack}
        canGoBack={currentStepIndex > 0}
        unlockedSteps={unlockedSteps}
        onSelectStep={goToStep}
      />

      {/* Horizontal Step Transition Container */}
      <StepTransition stepKey={currentStep.id} direction={direction}>
        {currentStep.id === 'password' && (
          <PasswordScreen onSuccess={handlePasswordSuccess} />
        )}

        {currentStep.id === 'welcome' && (
          <WelcomeScreen
            onNext={handleNext}
            hasNextStep={currentStepIndex < STEP_DEFINITIONS.length - 1}
          />
        )}

        {currentStep.id === 'cake' && (
          <CakeCuttingScreen
            onNext={handleNext}
            hasNextStep={currentStepIndex < STEP_DEFINITIONS.length - 1}
          />
        )}

        {currentStep.id === 'puzzle' && (
          <PuzzleGame
            photoUrl={BIRTHDAY_CONFIG.media.puzzlePhoto}
            backgroundUrl={BIRTHDAY_CONFIG.media.puzzleBackground}
            onNext={handleNext}
            hasNextStep={currentStepIndex < STEP_DEFINITIONS.length - 1}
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
            hasNextStep={currentStepIndex < STEP_DEFINITIONS.length - 1}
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
            hasNextStep={currentStepIndex < STEP_DEFINITIONS.length - 1}
          />
        )}
      </StepTransition>
    </main>
  );
}
