import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { NextRequest, NextResponse } from 'next/server';
import { ADMIN_AUTH_CONFIG } from '@/config/app.config';

const DATA_DIR = path.join(process.cwd(), 'data');
const SECRET_FILE = path.join(DATA_DIR, '.session-secret');

interface SessionPayload {
  sub: 'admin';
  iat: number;
  exp: number;
  jti: string;
  pwdFp: string; // First 16 hex chars of SHA-256(storedAdminPasscode) to invalidate tokens on passcode change
}

let cachedSecret: Buffer | null = null;
const revokedJtis = new Map<string, number>();

function getSigningSecret(): Buffer {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return crypto.createHash('sha256').update(envSecret).digest();
  }

  if (cachedSecret) {
    return cachedSecret;
  }

  try {
    if (fs.existsSync(SECRET_FILE)) {
      const hex = fs.readFileSync(SECRET_FILE, 'utf8').trim();
      if (/^[a-f0-9]{64}$/i.test(hex)) {
        cachedSecret = Buffer.from(hex, 'hex');
        return cachedSecret;
      }
    }
  } catch {
    // Regenerate below if unreadable
  }

  const generated = crypto.randomBytes(32);
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(SECRET_FILE, generated.toString('hex'), {
      encoding: 'utf8',
      mode: 0o600,
    });
  } catch {
    // Ephemeral fallback if filesystem is read-only
  }

  cachedSecret = generated;
  return cachedSecret;
}

function getPasscodeFingerprint(storedPasscode: string): string {
  return crypto
    .createHash('sha256')
    .update(storedPasscode)
    .digest('hex')
    .slice(0, 16);
}

function pruneRevokedTokens(nowMs: number): void {
  revokedJtis.forEach((expMs, jti) => {
    if (expMs <= nowMs) {
      revokedJtis.delete(jti);
    }
  });
}

export function createSessionToken(storedPasscode: string): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: 'admin',
    iat: nowSec,
    exp: nowSec + ADMIN_AUTH_CONFIG.SESSION_TTL_SECONDS,
    jti: crypto.randomUUID(),
    pwdFp: getPasscodeFingerprint(storedPasscode),
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');

  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined,
  storedPasscode: string
): SessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');

  const bufProvided = Buffer.from(providedSig, 'utf8');
  const bufExpected = Buffer.from(expectedSig, 'utf8');
  if (
    bufProvided.length !== bufExpected.length ||
    !crypto.timingSafeEqual(bufProvided, bufExpected)
  ) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as unknown;

    if (!decoded || typeof decoded !== 'object') return null;
    const candidate = decoded as Partial<SessionPayload>;
    if (
      candidate.sub !== 'admin' ||
      typeof candidate.exp !== 'number' ||
      typeof candidate.iat !== 'number' ||
      typeof candidate.jti !== 'string' ||
      typeof candidate.pwdFp !== 'string'
    ) {
      return null;
    }

    const nowMs = Date.now();
    pruneRevokedTokens(nowMs);
    if (candidate.exp * 1000 <= nowMs) return null;
    if (revokedJtis.has(candidate.jti)) return null;

    // Auto-invalidate sessions if the admin passcode changed
    const currentFp = getPasscodeFingerprint(storedPasscode);
    if (candidate.pwdFp !== currentFp) return null;

    return candidate as SessionPayload;
  } catch {
    return null;
  }
}

export function revokeSessionToken(token: string | undefined, storedPasscode: string): void {
  const verified = verifySessionToken(token, storedPasscode);
  if (verified) {
    revokedJtis.set(verified.jti, verified.exp * 1000);
  }
}

export function readCookieFromRequest(request: NextRequest, name: string): string | undefined {
  if (request.cookies && typeof request.cookies.get === 'function') {
    return request.cookies.get(name)?.value;
  }
  const rawHeader = request.headers?.get('cookie');
  if (!rawHeader) return undefined;
  const pairs = rawHeader.split(';');
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx === -1) continue;
    const key = pair.slice(0, eqIdx).trim();
    if (key === name) {
      return pair.slice(eqIdx + 1).trim();
    }
  }
  return undefined;
}

export function isAdminRequestAuthenticated(
  request: NextRequest,
  storedPasscode: string
): boolean {
  const cookieToken = readCookieFromRequest(request, ADMIN_AUTH_CONFIG.COOKIE_NAME);
  return verifySessionToken(cookieToken, storedPasscode) !== null;
}

export function attachAdminSessionCookie<T>(
  response: NextResponse<T>,
  storedPasscode: string
): NextResponse<T> {
  const token = createSessionToken(storedPasscode);
  response.cookies.set(ADMIN_AUTH_CONFIG.COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ADMIN_AUTH_CONFIG.SESSION_TTL_SECONDS,
  });
  return response;
}

export function clearAdminSessionCookie<T>(
  response: NextResponse<T>
): NextResponse<T> {
  response.cookies.set(ADMIN_AUTH_CONFIG.COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}
