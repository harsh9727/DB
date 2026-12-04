/**
 * Centralized Configuration for FINAL SCREEN: A Simple Thank You ❤️
 *
 * Customize the closing heading, emotional paragraph, and sign-off lines
 * without modifying presentation or animation components.
 */

export interface ThankYouContentConfig {
  heading: string;
  message: string;
  closingLine: string;
  subClosingLine: string;
}

export const THANK_YOU_CONTENT: ThankYouContentConfig = {
  heading: 'Thank You! ❤️',
  message:
    'Thank you for being a beautiful part of my life. Every smile, every moment, and every memory with you means more than words can express.',
  closingLine: 'With Lots of Love ❤️',
  subClosingLine: 'Forever Special. Always Remembered. ✨',
};
