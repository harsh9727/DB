'use client';

export interface RectBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface PhotoSlotMetrics {
  isCompact: boolean;
  topOffset: number;
  maxW: number;
  maxH: number;
}

function getPhotoSlotMetrics(viewportW: number, viewportH: number): PhotoSlotMetrics {
  const isCompact = viewportW < 640;
  const topOffset = Math.max(
    58,
    Math.round(isCompact ? viewportH * 0.085 : viewportH * 0.095)
  );
  const maxH = isCompact
    ? Math.min(360, Math.round(viewportH * 0.41))
    : Math.min(460, Math.round(viewportH * 0.44));
  const maxW = isCompact ? viewportW * 0.78 : Math.min(430, viewportW * 0.48);

  return { isCompact, topOffset, maxW, maxH };
}

/**
 * Computes balanced centered photo bounds with generous vertical height for portrait/vertical
 * photos, while leaving clear room for the top progress pill, HAPPY BIRTHDAY text, and bottom CTA.
 */
export function computePhotoRect(
  viewportW: number,
  viewportH: number,
  imageAspect = 1.45
): RectBounds {
  const { topOffset, maxW, maxH } = getPhotoSlotMetrics(viewportW, viewportH);

  let w = maxH * imageAspect;
  let h = maxH;

  if (w > maxW) {
    w = maxW;
    h = w / imageAspect;
  }

  // Center vertically within the allocated photo height slot so landscape photos stay balanced above text
  const y = topOffset + Math.max(0, Math.round((maxH - h) / 2));

  return {
    x: Math.round((viewportW - w) / 2),
    y,
    w: Math.round(w),
    h: Math.round(h),
  };
}

/**
 * Computes the vertical band for the particle-formed HAPPY BIRTHDAY text directly below the full
 * vertical photo slot, reserving clear space at the bottom for the dedication heading and CTA button.
 */
export function computeTextRect(viewportW: number, viewportH: number): RectBounds {
  const { isCompact, topOffset, maxH } = getPhotoSlotMetrics(viewportW, viewportH);
  const gap = isCompact
    ? Math.max(12, Math.round(viewportH * 0.02))
    : Math.max(16, Math.round(viewportH * 0.025));
  const y = Math.round(topOffset + maxH + gap);
  const reservedBottom = isCompact ? 148 : 162;
  const maxAvailH = Math.max(76, viewportH - y - reservedBottom);
  const desiredH = isCompact
    ? Math.round(viewportH * 0.17)
    : Math.round(viewportH * 0.16);
  const h = Math.min(desiredH, maxAvailH);
  const w = Math.round(viewportW * 0.9);

  return {
    x: Math.round((viewportW - w) / 2),
    y,
    w,
    h,
  };
}

export function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export interface CanvasViewportState {
  width: number;
  height: number;
  dpr: number;
  isSized: boolean;
}

/**
 * Synchronizes a full-viewport 2D canvas buffer with clamped DPR and window dimensions.
 * Returns `true` only when the pixel dimensions changed so callers can skip redundant rebuilds.
 */
export function syncFullscreenCanvasSize(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  state: CanvasViewportState
): boolean {
  const nextW = window.innerWidth;
  const nextH = window.innerHeight;
  const nextDpr = Math.min(window.devicePixelRatio || 1, nextW < 640 ? 1.5 : 2);
  const targetW = Math.floor(nextW * nextDpr);
  const targetH = Math.floor(nextH * nextDpr);

  if (
    state.isSized &&
    nextW === state.width &&
    nextH === state.height &&
    canvas.width === targetW &&
    canvas.height === targetH
  ) {
    return false;
  }

  state.isSized = true;
  state.width = nextW;
  state.height = nextH;
  state.dpr = nextDpr;
  canvas.width = targetW;
  canvas.height = targetH;
  canvas.style.width = `${nextW}px`;
  canvas.style.height = `${nextH}px`;
  ctx.setTransform(nextDpr, 0, 0, nextDpr, 0, 0);
  return true;
}
