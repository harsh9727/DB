/**
 * Centralized Vintage Romantic Letter Configuration (Step 06)
 *
 * Edit any heading, salutation, paragraph, highlight phrase, or signature
 * in this file without modifying UI or animation components.
 * When content grows beyond one page, it automatically paginates cleanly across pages.
 */

export interface LetterParagraph {
  id: string;
  text: string;
  /** Optional phrases within this paragraph to subtly accentuate in warm ink */
  highlights?: string[];
  /** Visual role to adjust spacing or gentle emphasis */
  role?: 'body' | 'wish';
}

export interface LetterContentConfig {
  backgroundImage: string;
  mobileBackgroundImage: string;
  heading: string;
  salutation: string;
  paragraphs: LetterParagraph[];
  closing: string;
  signature: string;
  continueButtonLabel: string;
  skipButtonLabel: string;
  /** Characters revealed per tick */
  charsPerTick: number;
  /** Milliseconds between typing ticks (smaller = faster) */
  tickIntervalMs: number;
}

export interface LetterPage {
  pageIndex: number;
  showHeading: boolean;
  showSalutation: boolean;
  paragraphs: LetterParagraph[];
  showSignature: boolean;
}

export const LETTER_CONTENT: LetterContentConfig = {
  backgroundImage: '/images/vintage-letter-paper.webp',
  mobileBackgroundImage: '/images/vintage-letter-paper-portrait.webp',
  heading: 'A Letter From My Heart',
  salutation: 'My Dearest ❤️',
  paragraphs: [
    {
      id: 'p1',
      text: 'Today is all about you, but I wish you could see how special you make every ordinary day feel.',
      highlights: ['every ordinary day'],
      role: 'body',
    },
    {
      id: 'p2',
      text: 'Some people enter our lives and make everything a little more beautiful. Your smile, your happiness, and even the smallest moments become memories worth keeping.',
      highlights: ['memories worth keeping'],
      role: 'body',
    },
    {
      id: 'p3',
      text: 'I may not have the perfect words to express everything, but I want you to know that you deserve all the happiness, love, and beautiful surprises in the world.',
      highlights: ['all the happiness, love, and beautiful surprises'],
      role: 'body',
    },
    {
      id: 'p4',
      text: 'On your special day, I wish you endless smiles, beautiful dreams, and countless reasons to be happy.',
      highlights: ['endless smiles, beautiful dreams'],
      role: 'body',
    },
    {
      id: 'p5',
      text: 'May this new chapter of your life bring you everything your heart wishes for.',
      role: 'body',
    },
    {
      id: 'p6',
      text: 'Happy Birthday, My Special Person! ❤️',
      highlights: ['Happy Birthday, My Special Person! ❤️'],
      role: 'wish',
    },
  ],
  closing: 'With All My Love,',
  signature: 'Forever Yours ❤️',
  continueButtonLabel: 'One More Surprise ❤️',
  skipButtonLabel: 'Skip ✨',
  charsPerTick: 2,
  tickIntervalMs: 26,
};

/**
 * Automatically partitions the letter into balanced pages whenever content
 * exceeds comfortable reading space on a single vintage card view.
 */
export function paginateLetter(
  config: LetterContentConfig,
  options: { isMobile: boolean }
): LetterPage[] {
  const maxBodyChars = options.isMobile ? 270 : 440;
  const headingWeight = 110;
  const salutationWeight = 45;
  const signatureWeight = 90;
  const paragraphGapWeight = 32;

  const pages: LetterPage[] = [];
  let currentParagraphs: LetterParagraph[] = [];
  let currentWeight = headingWeight + salutationWeight;

  for (let i = 0; i < config.paragraphs.length; i++) {
    const paragraph = config.paragraphs[i];
    const pWeight = paragraph.text.length + paragraphGapWeight;
    const isFirstPage = pages.length === 0;
    const pageBudget = isFirstPage ? maxBodyChars : maxBodyChars + 60;

    if (
      currentParagraphs.length > 0 &&
      currentWeight + pWeight > pageBudget
    ) {
      pages.push({
        pageIndex: pages.length,
        showHeading: isFirstPage,
        showSalutation: isFirstPage,
        paragraphs: currentParagraphs,
        showSignature: false,
      });
      currentParagraphs = [paragraph];
      currentWeight = pWeight;
    } else {
      currentParagraphs.push(paragraph);
      currentWeight += pWeight;
    }
  }

  // Handle remaining paragraphs and reserve room for the signature
  const isFinalFirstPage = pages.length === 0;
  const finalBudget = isFinalFirstPage ? maxBodyChars : maxBodyChars + 60;

  if (
    currentParagraphs.length > 1 &&
    currentWeight + signatureWeight > finalBudget + 40
  ) {
    const lastParagraph = currentParagraphs.pop();
    pages.push({
      pageIndex: pages.length,
      showHeading: isFinalFirstPage,
      showSalutation: isFinalFirstPage,
      paragraphs: currentParagraphs,
      showSignature: false,
    });
    if (lastParagraph) {
      pages.push({
        pageIndex: pages.length,
        showHeading: false,
        showSalutation: false,
        paragraphs: [lastParagraph],
        showSignature: true,
      });
    }
  } else {
    pages.push({
      pageIndex: pages.length,
      showHeading: isFinalFirstPage,
      showSalutation: isFinalFirstPage,
      paragraphs: currentParagraphs,
      showSignature: true,
    });
  }

  return pages;
}
