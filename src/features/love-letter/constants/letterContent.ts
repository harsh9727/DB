/**
 * Centralized Vintage Romantic Letter Configuration (Step 09)
 *
 * Supports two pagination modes:
 * - 'auto': automatically balances paragraphs across pages based on viewport capacity
 * - 'custom': groups blocks cleanly by explicit `page` numbers (1, 2, 3...) so each page
 *             can hold any amount of chapter/story content configured in the Admin CMS.
 */

export type LetterParagraphRole = 'body' | 'wish' | 'chapter';
export type LetterPaginationMode = 'auto' | 'custom';

export interface LetterParagraph {
  id: string;
  text: string;
  /** Optional phrases within this paragraph to subtly accentuate in warm ink */
  highlights?: string[];
  /** Visual role: normal handwritten body, wish highlight, or chapter title */
  role?: LetterParagraphRole;
  /** 1-based page number used when paginationMode is 'custom' */
  page?: number;
}

export interface LetterContentConfig {
  backgroundImage: string;
  mobileBackgroundImage: string;
  heading: string;
  salutation: string;
  paginationMode?: LetterPaginationMode;
  paragraphs: LetterParagraph[];
  closing: string;
  signature: string;
  finalWish?: string;
  continueButtonLabel: string;
  skipButtonLabel: string;
  /** Characters revealed per tick */
  charsPerTick: number;
  /** Milliseconds between typing ticks (smaller = faster) */
  tickIntervalMs: number;
}

export interface LetterPage {
  pageIndex: number;
  customPageNumber?: number;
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
  paginationMode: 'auto',
  paragraphs: [
    {
      id: 'p1',
      text: 'Today is all about you, but I wish you could see how special you make every ordinary day feel.',
      highlights: ['every ordinary day'],
      role: 'body',
      page: 1,
    },
    {
      id: 'p2',
      text: 'Some people enter our lives and make everything a little more beautiful. Your smile, your happiness, and even the smallest moments become memories worth keeping.',
      highlights: ['memories worth keeping'],
      role: 'body',
      page: 1,
    },
    {
      id: 'p3',
      text: 'I may not have the perfect words to express everything, but I want you to know that you deserve all the happiness, love, and beautiful surprises in the world.',
      highlights: ['all the happiness, love, and beautiful surprises'],
      role: 'body',
      page: 1,
    },
    {
      id: 'p4',
      text: 'On your special day, I wish you endless smiles, beautiful dreams, and countless reasons to be happy.',
      highlights: ['endless smiles, beautiful dreams'],
      role: 'body',
      page: 2,
    },
    {
      id: 'p5',
      text: 'May this new chapter of your life bring you everything your heart wishes for.',
      role: 'body',
      page: 2,
    },
    {
      id: 'p6',
      text: 'Happy Birthday, My Special Person! ❤️',
      highlights: ['Happy Birthday, My Special Person! ❤️'],
      role: 'wish',
      page: 2,
    },
  ],
  closing: 'With Lots of Love,',
  signature: 'Forever Yours ❤️',
  finalWish: 'Happy Birthday Once Again! 🎂✨',
  continueButtonLabel: 'One More Surprise ❤️',
  skipButtonLabel: 'Skip ✨',
  charsPerTick: 2,
  tickIntervalMs: 26,
};

/**
 * Partitions the letter either explicitly by paragraph `page` number ('custom' mode)
 * or automatically by character budget ('auto' mode).
 */
export function paginateLetter(
  config: LetterContentConfig,
  options: { isMobile: boolean }
): LetterPage[] {
  if (config.paginationMode === 'custom') {
    const pageMap = new Map<number, LetterParagraph[]>();

    for (const paragraph of config.paragraphs) {
      const pageNum =
        typeof paragraph.page === 'number' && Number.isFinite(paragraph.page) && paragraph.page >= 1
          ? Math.floor(paragraph.page)
          : 1;
      const bucket = pageMap.get(pageNum);
      if (bucket) {
        bucket.push(paragraph);
      } else {
        pageMap.set(pageNum, [paragraph]);
      }
    }

    const sortedNumbers = Array.from(pageMap.keys()).sort((a, b) => a - b);
    if (sortedNumbers.length === 0) {
      return [
        {
          pageIndex: 0,
          customPageNumber: 1,
          showHeading: Boolean(config.heading.trim()),
          showSalutation: Boolean(config.salutation.trim()),
          paragraphs: [],
          showSignature: true,
        },
      ];
    }

    return sortedNumbers.map((pageNum, idx) => ({
      pageIndex: idx,
      customPageNumber: pageNum,
      showHeading: idx === 0 && Boolean(config.heading.trim()),
      showSalutation: idx === 0 && Boolean(config.salutation.trim()),
      paragraphs: pageMap.get(pageNum) ?? [],
      showSignature: idx === sortedNumbers.length - 1,
    }));
  }

  const maxBodyChars = options.isMobile ? 330 : 540;
  const headingWeight = 80;
  const salutationWeight = 36;
  const signatureWeight = 76;
  const paragraphGapWeight = 24;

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
