'use client';

import type { CreateTypes, Options as ConfettiOptions } from 'canvas-confetti';

const DEFAULT_ROMANTIC_COLORS = ['#ffd6e0', '#fb7185', '#f43f5e', '#d4af37', '#fff8f0'];
const CONFETTI_CANVAS_ID = 'birthday-confetti-canvas';

let confettiInstance: CreateTypes | null = null;
let confettiPromise: Promise<CreateTypes | null> | null = null;

/**
 * Lazily initializes a main-thread full-viewport confetti canvas (`useWorker: false`)
 * so viewport resizes, zoom changes, and DevTools toggles clear every frame cleanly
 * without leaving stale OffscreenCanvas streaks along the bottom/right edges.
 */
async function getConfettiRunner(): Promise<CreateTypes | null> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;

  const existingEl = document.getElementById(CONFETTI_CANVAS_ID);
  if (existingEl instanceof HTMLCanvasElement && confettiInstance) {
    const targetW = document.documentElement.clientWidth;
    const targetH = document.documentElement.clientHeight;
    if (existingEl.width === targetW && existingEl.height === targetH) {
      return confettiInstance;
    }
    // Recreate runner cleanly if viewport changed while confetti was idle
    confettiInstance.reset();
    existingEl.remove();
    confettiInstance = null;
    confettiPromise = null;
  }

  if (confettiInstance) return confettiInstance;

  if (!confettiPromise) {
    confettiPromise = import('canvas-confetti')
      .then(({ default: confetti }) => {
        const existing = document.getElementById(CONFETTI_CANVAS_ID);
        let canvas = existing instanceof HTMLCanvasElement ? existing : null;
        if (!canvas) {
          canvas = document.createElement('canvas');
          canvas.id = CONFETTI_CANVAS_ID;
          canvas.setAttribute('aria-hidden', 'true');
          canvas.style.position = 'fixed';
          canvas.style.inset = '0';
          canvas.style.width = '100%';
          canvas.style.height = '100%';
          canvas.style.pointerEvents = 'none';
          canvas.style.zIndex = '100';
          document.body.appendChild(canvas);
        }

        confettiInstance = confetti.create(canvas, {
          resize: true,
          useWorker: false,
          disableForReducedMotion: true,
        });
        return confettiInstance;
      })
      .catch(() => {
        confettiPromise = null;
        return null;
      });
  }

  return confettiPromise;
}

/**
 * Lazily loads canvas-confetti only when a celebration burst triggers.
 */
export async function fireConfetti(options: ConfettiOptions): Promise<void> {
  try {
    const runner = await getConfettiRunner();
    if (!runner) return;
    await runner(options);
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

  getConfettiRunner()
    .then((runner) => {
      if (cancelled || !runner) return;

      if (initialBurstCount > 0) {
        runner({
          particleCount: initialBurstCount,
          spread: 78,
          origin: { y: 0.56 },
          colors,
        });
      }

      const end = Date.now() + durationMs;
      const frame = () => {
        if (cancelled) return;
        runner({
          particleCount,
          angle: 60,
          spread,
          origin: { x: originXOffset, y: originY },
          colors,
        });
        runner({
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
    if (confettiInstance) {
      confettiInstance.reset();
    }
  };
}
