/**
 * Centralized Configuration for STEP 08: How Well Do You Know Us? 💕
 *
 * Customize questions, answer options, correct index (0-3), feedback messages,
 * retry behavior, and score-based final messages here without editing UI components.
 */

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  /** Zero-based index (0 to 3) of the single correct option */
  correctIndex: 0 | 1 | 2 | 3;
}

export interface QuizScoreMessage {
  minScore: number;
  maxScore: number;
  message: string;
}

export interface QuizContentConfig {
  title: string;
  introBadge: string;
  introDescription: string;
  startButtonLabel: string;
  correctFeedback: string;
  incorrectFeedback: string;
  selectionSavedFeedback: string;
  /** When true, users can freely select any answer and see right/wrong counts in the final result */
  revealAnswersAtEnd: boolean;
  allowUnlimitedRetries: boolean;
  /** Delay (ms) before automatically advancing to the next question */
  nextQuestionDelayMs: number;
  /** Delay (ms) before re-enabling options after an incorrect attempt */
  retryResetDelayMs: number;
  questions: QuizQuestion[];
  scoreMessages: QuizScoreMessage[];
  finalMessage: string;
  continueButtonLabel: string;
  audio: {
    successUrl: string;
    celebrationUrl: string;
  };
}

export const QUIZ_CONTENT: QuizContentConfig = {
  title: 'How Well Do You Know Us? 💕',
  introBadge: 'Memory Lane • Chapter 5',
  introDescription:
    "Let's take a little trip through our memories and see how much you remember about us!",
  startButtonLabel: 'Start Our Love Quiz ❤️',
  correctFeedback: 'Awww! You Remember! ❤️',
  incorrectFeedback: "Oops! That's Not It! 😜",
  selectionSavedFeedback: 'Answer Saved! ❤️',
  revealAnswersAtEnd: true,
  allowUnlimitedRetries: true,
  nextQuestionDelayMs: 650,
  retryResetDelayMs: 900,
  questions: [
    {
      id: 'q1',
      question: 'Where did we first meet?',
      options: [
        'At a cozy café',
        'Through mutual friends',
        'During an unexpected evening walk',
        'With a sweet surprise message',
      ],
      correctIndex: 0,
    },
    {
      id: 'q2',
      question: 'What was my very first impression of you?',
      options: [
        'That smile that brightened the whole room',
        'How effortlessly sweet and kind you felt',
        'A quiet warmth I never wanted to forget',
        'All of the above in one heartbeat',
      ],
      correctIndex: 3,
    },
    {
      id: 'q3',
      question: 'What is my favourite food to enjoy with you?',
      options: [
        'Cheesy Italian pasta & garlic bread',
        'Hot street-side snacks & masala chai',
        'Rich chocolate dessert after dinner',
        'Anything, as long as we share it together',
      ],
      correctIndex: 3,
    },
    {
      id: 'q4',
      question: 'What is my favourite colour?',
      options: [
        'Soft Blush Pink',
        'Deep Romantic Burgundy',
        'Warm Cream & Champagne Gold',
        'Midnight Blue',
      ],
      correctIndex: 1,
    },
    {
      id: 'q5',
      question: 'Which moment with you is my favourite?',
      options: [
        'Late-night conversations that never feel long enough',
        'Laughing endlessly over our silly inside jokes',
        'Quiet walks side by side with zero rush',
        'Every single ordinary moment turned special with you',
      ],
      correctIndex: 3,
    },
    {
      id: 'q6',
      question: 'What makes me smile instantly?',
      options: [
        'A surprise text from you in the middle of the day',
        'Seeing your eyes light up when you are happy',
        'Hearing your laugh even on a tiring day',
        'Every single one of these, always',
      ],
      correctIndex: 3,
    },
    {
      id: 'q7',
      question: 'What is my favourite thing about you?',
      options: [
        'Your gentle, caring heart',
        'Your cute playful energy',
        'The way you make everything feel warmer',
        'Everything that makes you uniquely you',
      ],
      correctIndex: 3,
    },
    {
      id: 'q8',
      question: 'What is our most memorable moment together?',
      options: [
        'Our first long heart-to-heart talk',
        'Sharing our favourite songs & snacks',
        'Laughing until our cheeks hurt over nothing',
        'That magical day we never wanted to end',
      ],
      correctIndex: 3,
    },
    {
      id: 'q9',
      question: 'Where would I love to travel with you?',
      options: [
        'Cozy misty mountains with warm coffee',
        'A sunset beach walk by calm ocean waves',
        'A twinkling winter city full of fairy lights',
        'Anywhere around the world beside you',
      ],
      correctIndex: 3,
    },
    {
      id: 'q10',
      question: 'What do I love most about us?',
      options: [
        'How effortless and real every moment feels',
        'How we turn tiny days into lifelong memories',
        'The comfort of knowing we always have each other',
        'All of it, today and every tomorrow',
      ],
      correctIndex: 3,
    },
  ],
  scoreMessages: [
    {
      minScore: 10,
      maxScore: 10,
      message: 'Perfect, you still remember every little moment we shared. 💗',
    },
    {
      minScore: 8,
      maxScore: 9,
      message: 'Awww! You Know Us So Well! 💕',
    },
    {
      minScore: 6,
      maxScore: 7,
      message: 'Not Bad! We Have More Memories To Make! 🥰',
    },
    {
      minScore: 4,
      maxScore: 5,
      message: 'Looks Like There Are Still So Many Beautiful Moments Ahead! 😜❤️',
    },
    {
      minScore: 0,
      maxScore: 3,
      message: "Don't Worry! Our Story Is Just Getting Started! ❤️",
    },
  ],
  finalMessage:
    "Every little memory with you is special to me. And I can't wait to create a thousand more memories together. ❤️",
  continueButtonLabel: 'Unwrap Your Special Gift 🎁',
  audio: {
    successUrl: '/audio/quiz-success.mp3',
    celebrationUrl: '/audio/celebration.mp3',
  },
};

/**
 * Resolves the celebration message matching a score against configured score brackets,
 * scaling proportionally whenever totalQuestions differs from the configured bracket scale.
 */
export function resolveQuizScoreMessage(
  score: number,
  totalQuestions: number,
  scoreMessages: readonly QuizScoreMessage[] = QUIZ_CONTENT.scoreMessages
): string {
  if (scoreMessages.length === 0) {
    return 'You Know Us So Well! ❤️';
  }

  const maxConfiguredScore = scoreMessages.reduce(
    (max, entry) => Math.max(max, entry.maxScore),
    0
  );

  const effectiveScore =
    totalQuestions > 0 && maxConfiguredScore > 0 && totalQuestions !== maxConfiguredScore
      ? score >= totalQuestions
        ? maxConfiguredScore
        : score <= 0
        ? 0
        : Math.min(
            maxConfiguredScore - 1,
            Math.round((score / totalQuestions) * maxConfiguredScore)
          )
      : score;

  const matched = scoreMessages.find(
    (entry) => effectiveScore >= entry.minScore && effectiveScore <= entry.maxScore
  );
  if (matched) {
    return matched.message;
  }

  const sorted = [...scoreMessages].sort((a, b) => b.minScore - a.minScore);
  return (
    sorted.find((entry) => effectiveScore >= entry.minScore)?.message ??
    sorted[sorted.length - 1].message
  );
}

/**
 * Returns the personalized celebration message matching the final score.
 */
export function getQuizScoreMessage(
  score: number,
  totalQuestions: number = QUIZ_CONTENT.questions.length
): string {
  return resolveQuizScoreMessage(score, totalQuestions, QUIZ_CONTENT.scoreMessages);
}
