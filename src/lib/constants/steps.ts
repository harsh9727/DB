import type { BirthdayExperienceConfig, StepDefinition } from '@/types/birthday.types';

export const BIRTHDAY_CONFIG: BirthdayExperienceConfig = {
  recipientName: 'My Special Person',
  romanticTitle: 'A Little Surprise Awaits You ❤️',
  welcomeMessage: 'Happy Birthday, Madam ji! ❤️',
  welcomeSubtitle:
    'Today is entirely dedicated to celebrating the most wonderful soul who makes every single moment brighter, softer, and infinitely more beautiful.',
  passwords: ['forever', 'birthday', 'special', 'surprise'],
  passwordHint:
    'Hint: A word that lasts for eternity ("forever") or today\'s celebration ("birthday")',
  media: {
    passwordBackground: '/images/birthday-bg.jpg',
    welcomeBackground: '/images/welcome-bg.jpg',
    welcomeMediaType: 'image',
    welcomePhoto: '/images/birthday-girl.jpg',
    welcomePortraitVideo: '',
    welcomeVideo: '/videos/birthday-background.mp4',
    romanticPhoto: '/images/romantic-photo-1.jpg',
    cupcakeImage: '/images/cupcake.png',
    puzzlePhoto: '/images/puzzle-photo.jpg',
    puzzleBackground: '/images/puzzle-background.jpg',
  },
};

/**
 * Centralized Step Architecture:
 * Default ordered list of all 10 birthday surprise steps.
 */
export const STEP_DEFINITIONS: StepDefinition[] = [
  {
    id: 'password',
    index: 0,
    title: 'The Secret Key',
    subtitle: 'Unlock the surprise',
    isUnlocked: true,
  },
  {
    id: 'welcome',
    index: 1,
    title: 'Happy Birthday',
    subtitle: 'Welcome to your journey',
    isUnlocked: false,
  },
  {
    id: 'cake',
    index: 2,
    title: 'Birthday Cupcake',
    subtitle: 'Make a wish & cut the cupcake',
    isUnlocked: false,
  },
  {
    id: 'fireworks',
    index: 3,
    title: 'Midnight Fireworks',
    subtitle: 'A sky full of sparkles just for you',
    isUnlocked: false,
  },
  {
    id: 'puzzle',
    index: 4,
    title: 'Memory Puzzle',
    subtitle: 'Piece our memories together',
    isUnlocked: false,
  },
  {
    id: 'quiz',
    index: 5,
    title: 'How Well Do You Know Us?',
    subtitle: 'A playful little love quiz',
    isUnlocked: false,
  },
  {
    id: 'gift',
    index: 6,
    title: 'One Special Gift',
    subtitle: 'Unwrap your romantic surprise',
    isUnlocked: false,
  },
  {
    id: 'memories',
    index: 7,
    title: 'Memories With You',
    subtitle: 'Every picture holds a little piece of my heart',
    isUnlocked: false,
  },
  {
    id: 'letter',
    index: 8,
    title: 'A Letter From My Heart',
    subtitle: 'Words from my soul',
    isUnlocked: false,
  },
  {
    id: 'thankyou',
    index: 9,
    title: 'Thank You',
    subtitle: 'With lots of love',
    isUnlocked: false,
  },
];
