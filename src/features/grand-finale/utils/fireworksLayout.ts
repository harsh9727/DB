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
  const maxH = isCompact ? Math.min(220, viewportH * 0.27) : Math.min(340, viewportH * 0.34);
  const maxW = isCompact ? viewportW * 0.78 : Math.min(430, viewportW * 0.48);

  let w = maxH * imageAspect;
  let h = maxH;

  if (w > maxW) {
    w = maxW;
    h = w / imageAspect;
  }

  const topOffset = Math.max(66, Math.round(isCompact ? viewportH * 0.115 : viewportH * 0.11));

  return {
    x: Math.round((viewportW - w) / 2),
    y: topOffset,
    w: Math.round(w),
    h: Math.round(h),
  };
}

/**
 * Computes the vertical band for the particle-formed HAPPY BIRTHDAY text directly below the photo,
 * reserving clear space at the bottom for the dedication heading and CTA button.
 */
export function computeTextRect(viewportW: number, viewportH: number): RectBounds {
  const photo = computePhotoRect(viewportW, viewportH);
  const isCompact = viewportW < 640;
  const gap = isCompact ? Math.max(12, viewportH * 0.022) : Math.max(16, viewportH * 0.028);
  const y = Math.round(photo.y + photo.h + gap);
  const reservedBottom = isCompact ? 156 : 170;
  const maxAvailH = Math.max(76, viewportH - y - reservedBottom);
  const desiredH = isCompact ? Math.round(viewportH * 0.18) : Math.round(viewportH * 0.17);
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
