const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Recursively checks parsed JSON objects to block prototype-pollution keys.
 */
export function hasUnsafeObjectKeys(value: unknown, depth = 0): boolean {
  if (depth > 20 || value === null || typeof value !== 'object') {
    return false;
  }

  if (Array.isArray(value)) {
    return value.some((item) => hasUnsafeObjectKeys(item, depth + 1));
  }

  const record = value as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (FORBIDDEN_KEYS.has(key)) {
      return true;
    }
    if (Object.prototype.hasOwnProperty.call(record, key)) {
      if (hasUnsafeObjectKeys(record[key], depth + 1)) {
        return true;
      }
    }
  }
  return false;
}
