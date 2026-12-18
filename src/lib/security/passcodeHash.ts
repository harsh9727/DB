import crypto from 'crypto';

const SCRYPT_PREFIX = 'scrypt$';
const SALT_BYTES = 16;
const KEY_LENGTH = 64;
const SCRYPT_COST = { N: 16384, r: 8, p: 1 } as const;

/**
 * Returns the initial fallback passcode strictly on the server so no default
 * credential is ever bundled into client JavaScript.
 */
export function getServerDefaultAdminPasscode(): string {
  const fromEnv = process.env.ADMIN_PASSCODE?.trim();
  return fromEnv && fromEnv.length > 0 ? fromEnv : 'admin123';
}

export function isPasscodeHashed(stored: string): boolean {
  return stored.startsWith(SCRYPT_PREFIX);
}

/**
 * Hashes a passcode with a unique 16-byte random salt using Node's native scrypt.
 */
export function hashAdminPasscode(plaintext: string): string {
  const salt = crypto.randomBytes(SALT_BYTES);
  const derived = crypto.scryptSync(plaintext, salt, KEY_LENGTH, SCRYPT_COST);
  return `${SCRYPT_PREFIX}${salt.toString('hex')}$${derived.toString('hex')}`;
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Burn comparable time before returning false
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export interface PasscodeVerificationResult {
  valid: boolean;
  needsRehash: boolean;
}

/**
 * Verifies a candidate admin passcode against either a stored `scrypt$` hash
 * or a legacy plaintext passcode using constant-time comparison.
 */
export function verifyAdminPasscode(
  candidate: string,
  stored: string
): PasscodeVerificationResult {
  const cleanCandidate = candidate.trim();
  if (!cleanCandidate) {
    return { valid: false, needsRehash: false };
  }

  const effectiveStored =
    stored && stored.trim().length > 0
      ? stored.trim()
      : getServerDefaultAdminPasscode();

  if (!isPasscodeHashed(effectiveStored)) {
    const valid = timingSafeStringEqual(cleanCandidate, effectiveStored);
    return { valid, needsRehash: valid };
  }

  const parts = effectiveStored.split('$');
  if (parts.length !== 3) {
    return { valid: false, needsRehash: false };
  }

  const [, saltHex, hashHex] = parts;
  if (!saltHex || !hashHex) {
    return { valid: false, needsRehash: false };
  }

  try {
    const salt = Buffer.from(saltHex, 'hex');
    const expectedHash = Buffer.from(hashHex, 'hex');
    const derived = crypto.scryptSync(cleanCandidate, salt, expectedHash.length, SCRYPT_COST);
    const valid =
      derived.length === expectedHash.length &&
      crypto.timingSafeEqual(derived, expectedHash);
    return { valid, needsRehash: false };
  } catch {
    return { valid: false, needsRehash: false };
  }
}
