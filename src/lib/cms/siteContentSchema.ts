import { BIRTHDAY_CONFIG, STEP_DEFINITIONS } from '@/lib/constants/steps';
import type { BirthdayExperienceConfig, StepId } from '@/types/birthday.types';
import { QUIZ_CONTENT, type QuizContentConfig } from '@/features/love-quiz/constants/quizContent';
import { GIFT_CONTENT, type GiftSurpriseContent } from '@/features/special-gift/constants/giftContent';
import { MEMORIES_DATA, type MemoryItem } from '@/features/memories/constants/memoriesData';
import { FIREWORKS_CONFIG, type FireworksConfig } from '@/features/grand-finale/constants/fireworksConfig';
import { LETTER_CONTENT, type LetterContentConfig } from '@/features/love-letter/constants/letterContent';
import { THANK_YOU_CONTENT, type ThankYouContentConfig } from '@/features/thank-you/constants/thankYouContent';
import { isSafeLocalMediaUrl } from '@/lib/media/mediaTypes';

export interface ManagedStepItem {
  id: StepId;
  title: string;
  subtitle: string;
  enabled: boolean;
  music?: string;
}

export interface GeneralContentConfig extends BirthdayExperienceConfig {
  welcomeBadge: string;
  welcomeCtaLabel: string;
}

export interface CakeContentConfig {
  unlitMessage: string;
  litMessage: string;
  cutMessage: string;
  celebrationBadge: string;
  lightButtonLabel: string;
  blowButtonLabel: string;
  pickKnifeLabel: string;
  cutButtonLabel: string;
  nextButtonLabel: string;
}

export interface PuzzleContentConfig {
  introBadge: string;
  introHeading: string;
  introSubtitle: string;
  introStartLabel: string;
  gameHeading: string;
  gameSubtitle: string;
  completionHeading: string;
  completionSubtitle: string;
  completionButtonLabel: string;
}

export interface MemoriesSectionConfig {
  heading: string;
  subtitle: string;
  continueButtonLabel: string;
  items: MemoryItem[];
}

export type StepNavigationMode = 'after-password' | 'always-free' | 'sequential';

export interface SiteContentConfig {
  adminPasscode: string;
  navigationMode?: StepNavigationMode;
  privacyShieldEnabled?: boolean;
  steps: ManagedStepItem[];
  general: GeneralContentConfig;
  cake: CakeContentConfig;
  puzzle: PuzzleContentConfig;
  quiz: QuizContentConfig;
  gift: GiftSurpriseContent;
  memories: MemoriesSectionConfig;
  fireworks: FireworksConfig;
  letter: LetterContentConfig;
  thankyou: ThankYouContentConfig;
}

export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  // Never store a hardcoded admin secret inside client-reachable schema defaults.
  adminPasscode: '',
  navigationMode: 'sequential',
  privacyShieldEnabled: true,
  steps: STEP_DEFINITIONS.map((step) => ({
    id: step.id,
    title: step.title,
    subtitle: step.subtitle ?? '',
    enabled: true,
    music: '',
  })),
  general: {
    ...BIRTHDAY_CONFIG,
    passwords: [...BIRTHDAY_CONFIG.passwords],
    media: { ...BIRTHDAY_CONFIG.media },
    welcomeBadge: 'A Dedicated Celebration For You',
    welcomeCtaLabel: "Let's Begin Our Journey ❤️",
  },
  cake: {
    unlitMessage: "Before we cut the cupcake, let's make a wish! ❤️",
    litMessage: 'Watch the fireworks! Close your eyes & make a wish... ✨',
    cutMessage: "Your wish is now in the universe! Now let's cut your cupcake! 🧁",
    celebrationBadge: 'Your first birthday cupcake slice is ready! ❤️',
    lightButtonLabel: 'Light the Sparkler ✨',
    blowButtonLabel: 'Make a Wish & Blow the Sparkler 💗',
    pickKnifeLabel: 'Pick Up the Cake Knife 🎂',
    cutButtonLabel: 'Drag Down to Cut the Cupcake 🧁',
    nextButtonLabel: 'Continue Our Surprise 💕',
  },
  puzzle: {
    introBadge: 'Chapter 4 • Romantic Challenge',
    introHeading: 'A Little Memory Puzzle ❤️',
    introSubtitle:
      'Every beautiful memory is made of little pieces. Put them together to reveal something special.',
    introStartLabel: 'Start Our Little Game 💗',
    gameHeading: "Let's Complete This Memory ❤️",
    gameSubtitle: 'Drag each piece into its correct place.',
    completionHeading: 'You Did It! ❤️',
    completionSubtitle:
      'Every little piece found its place, just like every beautiful moment has a special place in my heart.',
    completionButtonLabel: 'Take Our Love Quiz 💕',
  },
  quiz: {
    ...QUIZ_CONTENT,
    questions: QUIZ_CONTENT.questions.map((q) => ({
      ...q,
      options: [...q.options] as [string, string, string, string],
    })),
    scoreMessages: QUIZ_CONTENT.scoreMessages.map((m) => ({ ...m })),
    audio: { ...QUIZ_CONTENT.audio },
  },
  gift: {
    ...GIFT_CONTENT,
    media: { ...GIFT_CONTENT.media },
    audio: { ...GIFT_CONTENT.audio },
  },
  memories: {
    heading: 'Memories With You ❤️',
    subtitle: 'Every picture holds a little piece of my heart.',
    continueButtonLabel: 'Continue Our Story 💕',
    items: MEMORIES_DATA.map((item) => ({ ...item })),
  },
  fireworks: {
    ...FIREWORKS_CONFIG,
    palette: {
      gold: [...FIREWORKS_CONFIG.palette.gold],
      roseGold: [...FIREWORKS_CONFIG.palette.roseGold],
      pink: [...FIREWORKS_CONFIG.palette.pink],
      champagne: [...FIREWORKS_CONFIG.palette.champagne],
      white: [...FIREWORKS_CONFIG.palette.white],
      all: [...FIREWORKS_CONFIG.palette.all],
    },
    timings: { ...FIREWORKS_CONFIG.timings },
    particles: { ...FIREWORKS_CONFIG.particles },
    audio: { ...FIREWORKS_CONFIG.audio },
  },
  letter: {
    ...LETTER_CONTENT,
    paragraphs: LETTER_CONTENT.paragraphs.map((p) => ({
      ...p,
      highlights: p.highlights ? [...p.highlights] : undefined,
    })),
  },
  thankyou: {
    ...THANK_YOU_CONTENT,
  },
};

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function sanitizeOptionalMediaField(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed) return '';
  return isSafeLocalMediaUrl(trimmed) ? trimmed : fallback;
}

function sanitizeRequiredMediaField(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return isSafeLocalMediaUrl(trimmed) ? trimmed : fallback;
}

/**
 * Merges persisted partial configuration cleanly onto defaults so schema updates
 * never leave missing keys or undefined arrays, while sanitizing media paths.
 */
export function mergeSiteContent(
  incoming?: Partial<SiteContentConfig> | null
): SiteContentConfig {
  if (!incoming || !isPlainRecord(incoming)) {
    return structuredClone(DEFAULT_SITE_CONTENT);
  }

  const base = structuredClone(DEFAULT_SITE_CONTENT);

  let mergedSteps = base.steps;
  if (Array.isArray(incoming.steps) && incoming.steps.length > 0) {
    const validIds = new Set(base.steps.map((s) => s.id));
    const seen = new Set<StepId>();
    const filteredSaved: ManagedStepItem[] = [];

    for (const rawStep of incoming.steps) {
      if (!rawStep || typeof rawStep !== 'object' || !validIds.has(rawStep.id)) {
        continue;
      }
      if (seen.has(rawStep.id)) continue;
      seen.add(rawStep.id);

      const defaultStep = base.steps.find((d) => d.id === rawStep.id);
      filteredSaved.push({
        id: rawStep.id,
        title:
          typeof rawStep.title === 'string' && rawStep.title.trim()
            ? rawStep.title
            : defaultStep?.title ?? rawStep.id,
        subtitle:
          typeof rawStep.subtitle === 'string'
            ? rawStep.subtitle
            : defaultStep?.subtitle ?? '',
        enabled: typeof rawStep.enabled === 'boolean' ? rawStep.enabled : true,
        music: sanitizeOptionalMediaField(rawStep.music, ''),
      });
    }

    const missingDefaults = base.steps.filter((s) => !seen.has(s.id));
    mergedSteps = [...filteredSaved, ...missingDefaults];
  }

  const incomingGeneralMedia = incoming.general?.media;
  const validPasswords =
    Array.isArray(incoming.general?.passwords) && incoming.general.passwords.length > 0
      ? incoming.general.passwords
          .filter((p): p is string => typeof p === 'string')
          .map((p) => p.trim())
          .filter(Boolean)
      : [];

  const sanitizedMemories = Array.isArray(incoming.memories?.items)
    ? incoming.memories.items
        .filter((item): item is MemoryItem => Boolean(item) && typeof item === 'object')
        .map((item, idx) => ({
          ...item,
          id: typeof item.id === 'number' ? item.id : idx + 1,
          image: sanitizeOptionalMediaField(item.image, ''),
          video: sanitizeOptionalMediaField(item.video, ''),
          music: sanitizeOptionalMediaField(item.music, ''),
        }))
    : base.memories.items;

  return {
    adminPasscode:
      typeof incoming.adminPasscode === 'string' && incoming.adminPasscode.trim().length > 0
        ? incoming.adminPasscode.trim()
        : base.adminPasscode,
    navigationMode:
      incoming.navigationMode === 'always-free' ||
      incoming.navigationMode === 'sequential' ||
      incoming.navigationMode === 'after-password'
        ? incoming.navigationMode
        : base.navigationMode,
    privacyShieldEnabled:
      typeof incoming.privacyShieldEnabled === 'boolean'
        ? incoming.privacyShieldEnabled
        : base.privacyShieldEnabled,
    steps: mergedSteps,
    general: {
      ...base.general,
      ...(incoming.general ?? {}),
      passwords: validPasswords.length > 0 ? validPasswords : base.general.passwords,
      media: {
        ...base.general.media,
        ...(incomingGeneralMedia ?? {}),
        passwordBackground: sanitizeRequiredMediaField(
          incomingGeneralMedia?.passwordBackground,
          base.general.media.passwordBackground
        ),
        welcomeBackground: sanitizeRequiredMediaField(
          incomingGeneralMedia?.welcomeBackground,
          base.general.media.welcomeBackground
        ),
        welcomeMediaType:
          incomingGeneralMedia?.welcomeMediaType === 'video' ? 'video' : 'image',
        welcomePhoto: sanitizeOptionalMediaField(
          incomingGeneralMedia?.welcomePhoto,
          base.general.media.welcomePhoto ?? ''
        ),
        welcomePortraitVideo: sanitizeOptionalMediaField(
          incomingGeneralMedia?.welcomePortraitVideo,
          base.general.media.welcomePortraitVideo ?? ''
        ),
        welcomeVideo: sanitizeOptionalMediaField(
          incomingGeneralMedia?.welcomeVideo,
          base.general.media.welcomeVideo ?? ''
        ),
        romanticPhoto: sanitizeOptionalMediaField(
          incomingGeneralMedia?.romanticPhoto,
          base.general.media.romanticPhoto ?? ''
        ),
        cupcakeImage: sanitizeOptionalMediaField(
          incomingGeneralMedia?.cupcakeImage,
          base.general.media.cupcakeImage ?? ''
        ),
        puzzlePhoto: sanitizeRequiredMediaField(
          incomingGeneralMedia?.puzzlePhoto,
          base.general.media.puzzlePhoto ?? ''
        ),
        puzzleBackground: sanitizeOptionalMediaField(
          incomingGeneralMedia?.puzzleBackground,
          base.general.media.puzzleBackground ?? ''
        ),
      },
    },
    cake: {
      ...base.cake,
      ...(incoming.cake ?? {}),
    },
    puzzle: {
      ...base.puzzle,
      ...(incoming.puzzle ?? {}),
    },
    quiz: {
      ...base.quiz,
      ...(incoming.quiz ?? {}),
      questions: Array.isArray(incoming.quiz?.questions)
        ? incoming.quiz.questions
        : base.quiz.questions,
      scoreMessages: Array.isArray(incoming.quiz?.scoreMessages)
        ? incoming.quiz.scoreMessages
        : base.quiz.scoreMessages,
      audio: {
        ...base.quiz.audio,
        ...(incoming.quiz?.audio ?? {}),
      },
    },
    gift: {
      ...base.gift,
      ...(incoming.gift ?? {}),
      media: {
        ...base.gift.media,
        ...(incoming.gift?.media ?? {}),
        photoUrl: sanitizeRequiredMediaField(
          incoming.gift?.media?.photoUrl,
          base.gift.media.photoUrl
        ),
        videoUrl: sanitizeOptionalMediaField(
          incoming.gift?.media?.videoUrl,
          ''
        ),
        boxTextureUrl: sanitizeOptionalMediaField(
          incoming.gift?.media?.boxTextureUrl,
          ''
        ),
      },
      audio: {
        ...base.gift.audio,
        ...(incoming.gift?.audio ?? {}),
      },
    },
    memories: {
      ...base.memories,
      ...(incoming.memories ?? {}),
      items: sanitizedMemories,
    },
    fireworks: {
      ...base.fireworks,
      ...(incoming.fireworks ?? {}),
      photoPath: sanitizeRequiredMediaField(
        incoming.fireworks?.photoPath,
        base.fireworks.photoPath
      ),
      palette: {
        ...base.fireworks.palette,
        ...(incoming.fireworks?.palette ?? {}),
      },
      timings: {
        ...base.fireworks.timings,
        ...(incoming.fireworks?.timings ?? {}),
      },
      particles: {
        ...base.fireworks.particles,
        ...(incoming.fireworks?.particles ?? {}),
      },
      audio: {
        ...base.fireworks.audio,
        ...(incoming.fireworks?.audio ?? {}),
      },
    },
    letter: {
      ...base.letter,
      ...(incoming.letter ?? {}),
      paginationMode:
        incoming.letter?.paginationMode === 'custom' ? 'custom' : 'auto',
      paragraphs: Array.isArray(incoming.letter?.paragraphs)
        ? incoming.letter.paragraphs
        : base.letter.paragraphs,
    },
    thankyou: {
      ...base.thankyou,
      ...(incoming.thankyou ?? {}),
    },
  };
}
