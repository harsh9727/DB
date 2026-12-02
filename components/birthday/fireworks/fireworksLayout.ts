'use client';

export interface RectBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Computes balanced centered portrait/landscape photo bounds leaving clear vertical room
 * for the top progress pill, the HAPPY BIRTHDAY sparkle text below, and the finale CTA.
 */
export function computePhotoRect(
  viewportW: number,
  viewportH: number,
  imageAspect = 1.45
): RectBounds {
  const isCompact = viewportW < 640;
  const maxH = isCompact ? viewportH * 0.29 : viewportH * 0.35;
  const maxW = isCompact ? viewportW * 0.78 : Math.min(430, viewportW * 0.48);

  let w = maxH * imageAspect;
  let h = maxH;

  if (w > maxW) {
    w = maxW;
    h = w / imageAspect;
  }

  const topOffset = isCompact ? viewportH * 0.115 : viewportH * 0.11;

  return {
    x: Math.round((viewportW - w) / 2),
    y: Math.round(topOffset),
    w: Math.round(w),
    h: Math.round(h),
  };
}

/**
 * Computes the vertical band for the particle-formed HAPPY BIRTHDAY text directly below the photo.
 */
export function computeTextRect(viewportW: number, viewportH: number): RectBounds {
  const photo = computePhotoRect(viewportW, viewportH);
  const isCompact = viewportW < 640;
  const gap = isCompact ? Math.max(14, viewportH * 0.024) : Math.max(18, viewportH * 0.032);
  const y = Math.round(photo.y + photo.h + gap);
  const h = isCompact ? Math.round(viewportH * 0.19) : Math.round(viewportH * 0.17);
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
