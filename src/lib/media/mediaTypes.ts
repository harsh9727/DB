import {
  AUDIO_EXTENSIONS,
  IMAGE_EXTENSIONS,
  PUBLIC_MEDIA_DIRECTORIES,
  VIDEO_EXTENSIONS,
} from '@/config/app.config';
import type { MediaPickerKind } from '@/types/shared.types';

const ALLOWED_DIR_PREFIXES = PUBLIC_MEDIA_DIRECTORIES.map((dir) => `/${dir}/`);

/**
 * Validates that a media path is a safe local root-relative asset URL
 * inside approved `public/` folders without traversal or dangerous schemes.
 */
export function isSafeLocalMediaUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 512) return false;
  if (/[\x00-\x1f\x7f\\"'`<>]/.test(trimmed)) return false;
  if (trimmed.includes('..') || trimmed.startsWith('//')) return false;

  const lower = trimmed.toLowerCase();
  return ALLOWED_DIR_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

/**
 * Sanitizes a media URL for safe usage in `<img>`, `<video>`, `<audio>`, or CSS `url(...)`.
 * Returns `fallback` if the path fails validation.
 */
export function resolveSafeMediaUrl(url: unknown, fallback = ''): string {
  if (typeof url === 'string' && isSafeLocalMediaUrl(url)) {
    return url.trim();
  }
  return fallback;
}

/**
 * Escapes characters that could break out of a CSS `url("...")` declaration.
 */
export function toSafeCssUrl(url: unknown, fallback = ''): string {
  const safe = resolveSafeMediaUrl(url, fallback);
  if (!safe) return '';
  return safe.replace(/["'()\\]/g, (ch) => `\\${ch}`);
}

/**
 * Returns standard HTML `<source>` MIME type matching a local video URL extension.
 */
export function getVideoMimeType(url: string): string {
  const clean = url.split('?')[0]?.toLowerCase() ?? '';
  if (clean.endsWith('.webm')) return 'video/webm';
  if (clean.endsWith('.mov')) return 'video/quicktime';
  return 'video/mp4';
}

/**
 * Maps any video filename to its generated WebP poster path under `/videos/posters/`.
 */
export function derivePosterUrl(videoUrl: string): string {
  const clean = videoUrl.split('?')[0] ?? '';
  const fileName = clean.split('/').pop() ?? '';
  if (!fileName) return '';
  const dotIdx = fileName.lastIndexOf('.');
  const stem = dotIdx > 0 ? fileName.slice(0, dotIdx) : fileName;
  return `/videos/posters/${stem}.webp`;
}

/**
 * Determines media category from filename extension and/or MIME type.
 */
export function getMediaKindFromExtOrMime(
  ext: string,
  mime = ''
): MediaPickerKind | null {
  const lowerExt = ext.toLowerCase();
  const lowerMime = mime.toLowerCase();

  if (VIDEO_EXTENSIONS.has(lowerExt) || lowerMime.startsWith('video/')) {
    return 'video';
  }
  if (AUDIO_EXTENSIONS.has(lowerExt) || lowerMime.startsWith('audio/')) {
    return 'audio';
  }
  if (IMAGE_EXTENSIONS.has(lowerExt) || lowerMime.startsWith('image/')) {
    return 'image';
  }
  return null;
}

/**
 * Checks if both extension and MIME type strictly belong to the same media kind
 * (when a non-generic MIME type is provided).
 */
export function isExtensionCompatibleWithMime(
  ext: string,
  mime: string
): MediaPickerKind | null {
  const lowerExt = ext.toLowerCase();
  const lowerMime = mime.toLowerCase();

  let extKind: MediaPickerKind | null = null;
  if (IMAGE_EXTENSIONS.has(lowerExt)) extKind = 'image';
  else if (VIDEO_EXTENSIONS.has(lowerExt)) extKind = 'video';
  else if (AUDIO_EXTENSIONS.has(lowerExt)) extKind = 'audio';

  if (!extKind) return null;
  if (!lowerMime || lowerMime === 'application/octet-stream') {
    return extKind;
  }

  if (extKind === 'image' && lowerMime.startsWith('image/') && !lowerMime.includes('svg')) {
    return 'image';
  }
  if (extKind === 'video' && lowerMime.startsWith('video/')) {
    return 'video';
  }
  if (extKind === 'audio' && lowerMime.startsWith('audio/')) {
    return 'audio';
  }

  return null;
}

/**
 * Produces a URL-safe, path-safe filename stem capped at 48 chars.
 */
export function sanitizeUploadBaseName(rawBaseName: string): string {
  const cleaned = rawBaseName
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || 'upload';
}
