'use client';

import type { Options as ConfettiOptions } from 'canvas-confetti';

const DEFAULT_ROMANTIC_COLORS = ['#ffd6e0', '#fb7185', '#f43f5e', '#d4af37', '#fff8f0'];

/**
 * Lazily loads canvas-confetti only when a celebration burst triggers.
 */
export async function fireConfetti(options: ConfettiOptions): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const { default: confetti } = await import('canvas-confetti');
    confetti(options);
  } catch {
    // Graceful fallback if confetti fails
  }
}

/**
 * Triggers synchronized side-cannon confetti frames without bundling canvas-confetti eagerly.
 * Returns a cancellation function suitable for React useEffect cleanup.
 */
export function fireSideConfetti(options?: {
  durationMs?: number;
  particleCount?: number;
  spread?: number;
  originXOffset?: number;
  originY?: number;
  initialBurstCount?: number;
  colors?: string[];
}): () => void {
  if (typeof window === 'undefined') return () => {};

  const {
    durationMs = 1400,
    particleCount = 2,
    spread = 52,
    originXOffset = 0.1,
    originY = 0.7,
    initialBurstCount = 0,
    colors = DEFAULT_ROMANTIC_COLORS,
  } = options ?? {};

  let cancelled = false;
  let rafId = 0;

  import('canvas-confetti')
    .then(({ default: confetti }) => {
      if (cancelled) return;
      if (initialBurstCount > 0) {
        confetti({
          particleCount: initialBurstCount,
          spread: 78,
          origin: { y: 0.56 },
          colors,
        });
      }

      const end = Date.now() + durationMs;
      const frame = () => {
        if (cancelled) return;
        confetti({
          particleCount,
          angle: 60,
          spread,
          origin: { x: originXOffset, y: originY },
          colors,
        });
        confetti({
          particleCount,
          angle: 120,
          spread,
          origin: { x: 1 - originXOffset, y: originY },
          colors,
        });
        if (Date.now() < end) {
          rafId = requestAnimationFrame(frame);
        }
      };

      rafId = requestAnimationFrame(frame);
    })
    .catch(() => {});

  return () => {
    cancelled = true;
    cancelAnimationFrame(rafId);
  };
}
