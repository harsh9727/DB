/**
 * Centralized Configuration & Surprise Content for STEP 07: One Special Gift 🎁
 *
 * Replace the local photo, optional video, audio paths, or message text below
 * without modifying any UI or 3D animation components.
 */

export type GiftStage =
  | 'intro'
  | 'ribbon-untying'
  | 'lid-opening'
  | 'gift-emerging'
  | 'gift-pausing'
  | 'gift-rotating'
  | 'gift-settling'
  | 'revealed';

export interface GiftSurpriseContent {
  introHeading: string;
  introSubtitle: string;
  tapInstruction: string;
  celebrationHeading: string;
  specialMessage: string;
  continueButtonLabel: string;
  backButtonLabel: string;
  media: {
    /** Local photograph path displayed inside the gift reveal card */
    photoUrl: string;
    photoAlt: string;
    photoCaption?: string;
    /** Optional local video path with native controls (hidden gracefully if missing) */
    videoUrl?: string;
    /** Optional local box texture overlay */
    boxTextureUrl?: string;
  };
  audio: {
    giftOpenUrl: string;
    giftCelebrationUrl: string;
  };
}

export const GIFT_CONTENT: GiftSurpriseContent = {
  introHeading: 'Something Special Is Waiting For You! ❤️',
  introSubtitle: 'I have one more little surprise for you. Are you ready to open it?',
  tapInstruction: 'Tap the gift to unwrap your surprise 🎁',
  celebrationHeading: 'Surprise! You Deserve All The Happiness ❤️',
  specialMessage:
    "The best gifts aren't always wrapped in boxes. Sometimes, the most beautiful gift is the happiness and memories we create together. ❤️",
  continueButtonLabel: 'Unlock Our Beautiful Memories 💕',
  backButtonLabel: 'Back to Love Quiz',
  media: {
    photoUrl: '/gifts/gift-surprise-photo.jpg',
    photoAlt: 'A cherished romantic memory keepsake',
    photoCaption: 'Forever my favourite gift ✨',
    videoUrl: '/gifts/gift-surprise-video.mp4',
    boxTextureUrl: '/gifts/gift-box-texture.webp',
  },
  audio: {
    giftOpenUrl: '/audio/gift-open.mp3',
    giftCelebrationUrl: '/audio/gift-celebration.mp3',
  },
};
