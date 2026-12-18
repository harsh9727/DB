import type { NextRequest } from 'next/server';
import { ADMIN_AUTH_CONFIG, UPLOAD_LIMITS } from '@/config/app.config';
import {
  getSiteContent,
  listPublicMedia,
  maskSiteContent,
  resetSiteContent,
  saveSiteContent,
} from '@/lib/cms/cmsServer';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import { validateSiteContentPayload } from '@/lib/cms/cmsValidation';
import { verifySameOriginRequest } from '@/lib/security/csrf';
import { hashAdminPasscode, verifyAdminPasscode } from '@/lib/security/passcodeHash';
import {
  checkRateLimit,
  getClientIp,
  resetRateLimit,
} from '@/lib/security/rateLimiter';
import { hasUnsafeObjectKeys } from '@/lib/security/sanitize';
import {
  attachAdminSessionCookie,
  clearAdminSessionCookie,
  isAdminRequestAuthenticated,
  readCookieFromRequest,
  revokeSessionToken,
} from '@/lib/security/sessionCookie';
import { apiError, apiSuccess } from '@/lib/utils/apiResponse';
import type {
  CmsAuthVerifyResponse,
  CmsGetResponse,
  CmsLogoutResponse,
  CmsMutationResponse,
} from '@/types/shared.types';

export const dynamic = 'force-dynamic';

const ALLOWED_POST_ACTIONS = new Set(['verify', 'reset', 'logout']);

async function parseBoundedJsonBody(
  request: NextRequest
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; error: string; status: number }> {
  const contentType = request.headers.get('content-type')?.toLowerCase() ?? '';
  if (!contentType.includes('application/json')) {
    return { ok: false, error: 'Unsupported content type. Expected application/json.', status: 415 };
  }

  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > UPLOAD_LIMITS.MAX_JSON_BODY_BYTES) {
    return { ok: false, error: 'Request payload exceeds maximum allowed size.', status: 413 };
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return { ok: false, error: 'Unable to read request body.', status: 400 };
  }

  if (Buffer.byteLength(rawText, 'utf8') > UPLOAD_LIMITS.MAX_JSON_BODY_BYTES) {
    return { ok: false, error: 'Request payload exceeds maximum allowed size.', status: 413 };
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Request body must be a JSON object.', status: 400 };
    }
    if (hasUnsafeObjectKeys(parsed)) {
      return { ok: false, error: 'Forbidden property names in JSON payload.', status: 400 };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, error: 'Malformed JSON body.', status: 400 };
  }
}

export async function GET(request: NextRequest) {
  try {
    const content = await getSiteContent();
    const isAdmin = isAdminRequestAuthenticated(request, content.adminPasscode);
    const masked = maskSiteContent(content);

    if (isAdmin) {
      const mediaAssets = await listPublicMedia();
      const responseBody: CmsGetResponse = {
        authenticated: true,
        content: masked,
        mediaAssets,
      };
      return apiSuccess(responseBody);
    }

    const publicBody: CmsGetResponse = {
      authenticated: false,
      content: masked,
    };
    return apiSuccess(publicBody);
  } catch {
    return apiError('Failed to load site content.', 500);
  }
}

export async function PUT(request: NextRequest) {
  try {
    if (!verifySameOriginRequest(request)) {
      return apiError('Forbidden: cross-origin request rejected.', 403);
    }

    const clientIp = getClientIp(request);
    const writeRate = checkRateLimit(
      `cms-write:${clientIp}`,
      ADMIN_AUTH_CONFIG.WRITE_RATE_LIMIT_MAX,
      ADMIN_AUTH_CONFIG.WRITE_RATE_LIMIT_WINDOW_MS
    );
    if (!writeRate.allowed) {
      return apiError('Too many save attempts. Please wait a moment.', 429, {
        retryAfterSec: writeRate.retryAfterSec,
      });
    }

    const existing = await getSiteContent();
    if (!isAdminRequestAuthenticated(request, existing.adminPasscode)) {
      return apiError('Unauthorized: admin session expired or missing.', 401);
    }

    const parsedBody = await parseBoundedJsonBody(request);
    if (!parsedBody.ok) {
      return apiError(parsedBody.error, parsedBody.status);
    }

    const bodyKeys = Object.keys(parsedBody.data);
    for (const key of bodyKeys) {
      if (key !== 'content' && key !== 'newAdminPasscode') {
        return apiError(`Unexpected request field: ${key}`, 400);
      }
    }

    const validation = validateSiteContentPayload(parsedBody.data.content);
    if (!validation.ok) {
      return apiError(validation.error, 400);
    }

    let nextPasscode = existing.adminPasscode;
    let passcodeChanged = false;
    const rawNewPasscode = parsedBody.data.newAdminPasscode;

    if (rawNewPasscode !== undefined) {
      if (typeof rawNewPasscode !== 'string') {
        return apiError('newAdminPasscode must be a string.', 400);
      }
      const trimmedNew = rawNewPasscode.trim();
      if (trimmedNew.length > 0) {
        if (
          trimmedNew.length < ADMIN_AUTH_CONFIG.MIN_PASSCODE_LENGTH ||
          trimmedNew.length > ADMIN_AUTH_CONFIG.MAX_PASSCODE_LENGTH
        ) {
          return apiError(
            `Admin passcode must be between ${ADMIN_AUTH_CONFIG.MIN_PASSCODE_LENGTH} and ${ADMIN_AUTH_CONFIG.MAX_PASSCODE_LENGTH} characters.`,
            400
          );
        }
        nextPasscode = hashAdminPasscode(trimmedNew);
        passcodeChanged = true;
      }
    }

    const nextPayload: Partial<SiteContentConfig> = {
      ...validation.data,
      adminPasscode: nextPasscode,
    };

    const saved = await saveSiteContent(nextPayload);
    const mediaAssets = await listPublicMedia();

    const response = apiSuccess<CmsMutationResponse>({
      ok: true,
      content: maskSiteContent(saved),
      mediaAssets,
    });

    if (passcodeChanged) {
      const prevToken = readCookieFromRequest(request, ADMIN_AUTH_CONFIG.COOKIE_NAME);
      revokeSessionToken(prevToken, existing.adminPasscode);
      attachAdminSessionCookie(response, saved.adminPasscode);
    }

    return response;
  } catch {
    return apiError('Failed to save site content.', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOriginRequest(request)) {
      return apiError('Forbidden: cross-origin request rejected.', 403);
    }

    const parsedBody = await parseBoundedJsonBody(request);
    if (!parsedBody.ok) {
      return apiError(parsedBody.error, parsedBody.status);
    }

    const action = parsedBody.data.action;
    if (typeof action !== 'string' || !ALLOWED_POST_ACTIONS.has(action)) {
      return apiError('Unsupported action.', 400);
    }

    for (const key of Object.keys(parsedBody.data)) {
      if (key !== 'action' && key !== 'passcode') {
        return apiError(`Unexpected request field: ${key}`, 400);
      }
    }

    const existing = await getSiteContent();

    if (action === 'logout') {
      const token = readCookieFromRequest(request, ADMIN_AUTH_CONFIG.COOKIE_NAME);
      revokeSessionToken(token, existing.adminPasscode);
      const res = apiSuccess<CmsLogoutResponse>({ ok: true });
      return clearAdminSessionCookie(res);
    }

    if (action === 'verify') {
      const clientIp = getClientIp(request);
      const loginRate = checkRateLimit(
        `cms-login:${clientIp}`,
        ADMIN_AUTH_CONFIG.LOGIN_RATE_LIMIT_MAX,
        ADMIN_AUTH_CONFIG.LOGIN_RATE_LIMIT_WINDOW_MS
      );
      if (!loginRate.allowed) {
        return apiError(
          `Too many login attempts. Please wait ${loginRate.retryAfterSec}s before trying again.`,
          429,
          { retryAfterSec: loginRate.retryAfterSec }
        );
      }

      const rawPasscode = parsedBody.data.passcode;
      if (
        typeof rawPasscode !== 'string' ||
        rawPasscode.trim().length === 0 ||
        rawPasscode.length > ADMIN_AUTH_CONFIG.MAX_PASSCODE_LENGTH
      ) {
        return apiError('Invalid admin passcode.', 401);
      }

      const verification = verifyAdminPasscode(rawPasscode, existing.adminPasscode);
      if (!verification.valid) {
        return apiError('Incorrect admin passcode.', 401);
      }

      resetRateLimit(`cms-login:${clientIp}`);

      // Transparently migrate legacy plaintext passcode to scrypt hash without locking out admin
      let activeContent = existing;
      if (verification.needsRehash) {
        activeContent = await saveSiteContent({
          ...existing,
          adminPasscode: hashAdminPasscode(rawPasscode.trim()),
        });
      }

      const mediaAssets = await listPublicMedia();
      const response = apiSuccess<CmsAuthVerifyResponse>({
        valid: true,
        content: maskSiteContent(activeContent),
        mediaAssets,
      });

      return attachAdminSessionCookie(response, activeContent.adminPasscode);
    }

    // action === 'reset'
    const clientIp = getClientIp(request);
    const writeRate = checkRateLimit(
      `cms-write:${clientIp}`,
      ADMIN_AUTH_CONFIG.WRITE_RATE_LIMIT_MAX,
      ADMIN_AUTH_CONFIG.WRITE_RATE_LIMIT_WINDOW_MS
    );
    if (!writeRate.allowed) {
      return apiError('Too many requests. Please wait a moment.', 429, {
        retryAfterSec: writeRate.retryAfterSec,
      });
    }

    if (!isAdminRequestAuthenticated(request, existing.adminPasscode)) {
      return apiError('Unauthorized: admin session expired or missing.', 401);
    }

    const fresh = await resetSiteContent(existing.adminPasscode);
    const mediaAssets = await listPublicMedia();
    return apiSuccess<CmsMutationResponse>({
      ok: true,
      content: maskSiteContent(fresh),
      mediaAssets,
    });
  } catch {
    return apiError('Failed to process request.', 500);
  }
}
