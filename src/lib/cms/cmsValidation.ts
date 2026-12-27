import { isSafeLocalMediaUrl } from '@/lib/media/mediaTypes';
import { hasUnsafeObjectKeys } from '@/lib/security/sanitize';
import type { SiteContentConfig } from './siteContentSchema';

const ALLOWED_TOP_LEVEL_KEYS = new Set([
  'adminPasscode',
  'navigationMode',
  'privacyShieldEnabled',
  'steps',
  'general',
  'cake',
  'puzzle',
  'quiz',
  'gift',
  'memories',
  'fireworks',
  'letter',
  'thankyou',
]);

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

/**
 * Validates untrusted CMS payloads strictly before merging/persisting.
 * Rejects prototype-pollution keys, unknown top-level sections, invalid types,
 * and unsafe non-local media URLs.
 */
export function validateSiteContentPayload(
  raw: unknown
): { ok: true; data: Partial<SiteContentConfig> } | { ok: false; error: string } {
  if (!isPlainRecord(raw)) {
    return { ok: false, error: 'Content payload must be a JSON object.' };
  }

  if (hasUnsafeObjectKeys(raw)) {
    return { ok: false, error: 'Payload contains forbidden property names.' };
  }

  for (const key of Object.keys(raw)) {
    if (!ALLOWED_TOP_LEVEL_KEYS.has(key)) {
      return { ok: false, error: `Unexpected content field: ${key}` };
    }
  }

  if (
    raw.navigationMode !== undefined &&
    raw.navigationMode !== 'after-password' &&
    raw.navigationMode !== 'always-free' &&
    raw.navigationMode !== 'sequential'
  ) {
    return { ok: false, error: 'Invalid navigationMode value.' };
  }

  if (
    raw.privacyShieldEnabled !== undefined &&
    typeof raw.privacyShieldEnabled !== 'boolean'
  ) {
    return { ok: false, error: 'Invalid privacyShieldEnabled value.' };
  }

  if (raw.steps !== undefined && !Array.isArray(raw.steps)) {
    return { ok: false, error: 'Invalid steps array.' };
  }

  const sectionKeys = [
    'general',
    'cake',
    'puzzle',
    'quiz',
    'gift',
    'memories',
    'fireworks',
    'letter',
    'thankyou',
  ] as const;

  for (const key of sectionKeys) {
    if (raw[key] !== undefined && !isPlainRecord(raw[key])) {
      return { ok: false, error: `Section "${key}" must be an object.` };
    }
  }

  if (isPlainRecord(raw.general)) {
    if (
      raw.general.passwords !== undefined &&
      (!Array.isArray(raw.general.passwords) ||
        raw.general.passwords.some((p) => typeof p !== 'string'))
    ) {
      return { ok: false, error: 'general.passwords must be an array of strings.' };
    }
    if (isPlainRecord(raw.general.media)) {
      for (const [mKey, mVal] of Object.entries(raw.general.media)) {
        if (mKey === 'welcomeMediaType') {
          if (mVal !== undefined && mVal !== 'image' && mVal !== 'video') {
            return {
              ok: false,
              error: 'Invalid welcomeMediaType value. Expected "image" or "video".',
            };
          }
          continue;
        }
        if (typeof mVal === 'string' && mVal.trim() && !isSafeLocalMediaUrl(mVal)) {
          return {
            ok: false,
            error: `Unsafe media path in general.media.${mKey}. Use a local /public path.`,
          };
        }
      }
    }
  }

  if (isPlainRecord(raw.memories) && raw.memories.items !== undefined) {
    if (!Array.isArray(raw.memories.items)) {
      return { ok: false, error: 'memories.items must be an array.' };
    }
    for (const item of raw.memories.items) {
      if (!isPlainRecord(item)) {
        return { ok: false, error: 'Each memory item must be an object.' };
      }
      for (const mediaField of ['image', 'video', 'music'] as const) {
        const val = item[mediaField];
        if (typeof val === 'string' && val.trim() && !isSafeLocalMediaUrl(val)) {
          return {
            ok: false,
            error: `Unsafe local media path in memory.${mediaField}.`,
          };
        }
      }
    }
  }

  if (isPlainRecord(raw.gift) && isPlainRecord(raw.gift.media)) {
    for (const mediaField of ['photoUrl', 'videoUrl', 'boxTextureUrl'] as const) {
      const val = raw.gift.media[mediaField];
      if (typeof val === 'string' && val.trim() && !isSafeLocalMediaUrl(val)) {
        return {
          ok: false,
          error: `Unsafe local media path in gift.media.${mediaField}.`,
        };
      }
    }
  }

  if (
    isPlainRecord(raw.fireworks) &&
    typeof raw.fireworks.photoPath === 'string' &&
    raw.fireworks.photoPath.trim() &&
    !isSafeLocalMediaUrl(raw.fireworks.photoPath)
  ) {
    return {
      ok: false,
      error: 'Unsafe local media path in fireworks.photoPath.',
    };
  }

  return { ok: true, data: raw as Partial<SiteContentConfig> };
}
