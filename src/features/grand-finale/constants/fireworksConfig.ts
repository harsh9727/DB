/**
 * Centralized Configuration for STEP 08: Midnight Fireworks Celebration 🎆❤️
 *
 * Customize the birthday photograph path, firework color palette, particle densities,
 * stage timings, romantic finale messages, and optional audio assets here.
 */

export type FireworksStage =
  | 'sky-intro'
  | 'fireworks-show'
  | 'photo-reveal'
  | 'text-reveal'
  | 'grand-finale';

export interface FireworksConfig {
  photoPath: string;
  celebrationText: string;
  finalHeading: string;
  finalSubtitle: string;
  continueButtonLabel: string;
  palette: {
    gold: string[];
    roseGold: string[];
    pink: string[];
    champagne: string[];
    white: string[];
    all: string[];
  };
  timings: {
    skyIntroMs: number;
    fireworksShowMs: number;
    photoRevealMs: number;
    textRevealMs: number;
    finaleMessageDelayMs: number;
    launchIntervalShowMs: number;
    launchIntervalFinaleMs: number;
  };
  particles: {
    desktopStars: number;
    mobileStars: number;
    ambientGoldMotes: number;
    desktopBurstMin: number;
    desktopBurstMax: number;
    mobileBurstMin: number;
    mobileBurstMax: number;
    desktopPhotoSampleStep: number;
    mobilePhotoSampleStep: number;
    desktopTextSampleStep: number;
    mobileTextSampleStep: number;
  };
  audio: {
    launchUrl: string;
    explosionUrl: string;
    celebrationUrl: string;
  };
}

export const FIREWORKS_CONFIG: FireworksConfig = {
  photoPath: '/images/birthday-girl.jpg',
  celebrationText: 'HAPPY BIRTHDAY',
  finalHeading: "You're My Most Beautiful Firework ❤️",
  finalSubtitle: 'May your life always shine brighter than the stars.',
  continueButtonLabel: "Open My Heart's Letter 💌",
  palette: {
    gold: ['#FFD700', '#FDE047', '#FACC15', '#FEF08A'],
    roseGold: ['#F6AD7B', '#E8998D', '#F4A261', '#E6C687'],
    pink: ['#FB7185', '#FDA4AF', '#F472B6', '#FF8FAB'],
    champagne: ['#F8F1E5', '#FDE68A', '#F3D5B5', '#FFF8F0'],
    white: ['#FFFFFF', '#FFFDF9', '#FFF1F2'],
    all: [
      '#FFD700',
      '#FDE047',
      '#F6AD7B',
      '#E6C687',
      '#FB7185',
      '#FDA4AF',
      '#F8F1E5',
      '#FFFFFF',
    ],
  },
  timings: {
    skyIntroMs: 1600,
    fireworksShowMs: 2800,
    photoRevealMs: 4200,
    textRevealMs: 4200,
    finaleMessageDelayMs: 900,
    launchIntervalShowMs: 500,
    launchIntervalFinaleMs: 950,
  },
  particles: {
    desktopStars: 320,
    mobileStars: 180,
    ambientGoldMotes: 48,
    desktopBurstMin: 72,
    desktopBurstMax: 115,
    mobileBurstMin: 46,
    mobileBurstMax: 72,
    desktopPhotoSampleStep: 4,
    mobilePhotoSampleStep: 5,
    desktopTextSampleStep: 2,
    mobileTextSampleStep: 2,
  },
  audio: {
    launchUrl: '/audio/firework-launch.mp3',
    explosionUrl: '/audio/firework-explosion.mp3',
    celebrationUrl: '/audio/celebration.mp3',
  },
};
