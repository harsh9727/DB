import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  hashAdminPasscode,
  verifyAdminPasscode,
  isPasscodeHashed,
} from '../src/lib/security/passcodeHash.ts';
import {
  createSessionToken,
  verifySessionToken,
  revokeSessionToken,
} from '../src/lib/security/sessionCookie.ts';
import { checkRateLimit, resetRateLimit } from '../src/lib/security/rateLimiter.ts';
import { hasUnsafeObjectKeys } from '../src/lib/security/sanitize.ts';
import { verifyFileMagicBytes } from '../src/lib/security/magicBytes.ts';
import { verifySameOriginRequest } from '../src/lib/security/csrf.ts';
import {
  isSafeLocalMediaUrl,
  resolveSafeMediaUrl,
  toSafeCssUrl,
  getVideoMimeType,
  derivePosterUrl,
  isExtensionCompatibleWithMime,
  sanitizeUploadBaseName,
} from '../src/lib/media/mediaTypes.ts';
import { needsWebCompatibilityConversion } from '../src/lib/media/ffmpegHelper.ts';
import {
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
} from '../src/lib/cms/siteContentSchema.ts';
import { validateSiteContentPayload } from '../src/lib/cms/cmsValidation.ts';
import {
  getSiteContent,
  saveSiteContent,
  resetSiteContent,
  maskSiteContent,
} from '../src/lib/cms/cmsServer.ts';
import { validateRomanticPassword } from '../src/features/secret-password/utils/passwordValidator.ts';
import { resolveQuizScoreMessage } from '../src/features/love-quiz/constants/quizContent.ts';
import { STEP_DEFINITIONS } from '../src/lib/constants/steps.ts';
import { reorderArrayItem } from '../src/lib/utils/arrayUtils.ts';
import { GET as cmsGet, PUT as cmsPut, POST as cmsPost } from '../src/app/api/cms/route.ts';
import { POST as uploadPost } from '../src/app/api/upload/route.ts';

const CONTENT_FILE = path.join(process.cwd(), 'data', 'site-content.json');
const BACKUP_FILE = path.join(process.cwd(), 'data', 'site-content.bak.json');

let originalSiteContentRaw = null;
let originalBackupRaw = null;

describe('Romantic Birthday Surprise — Security, CMS & Core Logic', () => {
  before(() => {
    if (fs.existsSync(CONTENT_FILE)) {
      originalSiteContentRaw = fs.readFileSync(CONTENT_FILE, 'utf8');
    }
    if (fs.existsSync(BACKUP_FILE)) {
      originalBackupRaw = fs.readFileSync(BACKUP_FILE, 'utf8');
    }
  });

  after(() => {
    if (originalSiteContentRaw !== null) {
      fs.writeFileSync(CONTENT_FILE, originalSiteContentRaw, 'utf8');
    }
    if (originalBackupRaw !== null) {
      fs.writeFileSync(BACKUP_FILE, originalBackupRaw, 'utf8');
    } else if (fs.existsSync(BACKUP_FILE)) {
      fs.unlinkSync(BACKUP_FILE);
    }
  });

  describe('1. Admin Authentication & Session Tokens', () => {
    it('hashes passcodes with unique random salts via scrypt and verifies securely', () => {
      const h1 = hashAdminPasscode('super-secret-2026');
      const h2 = hashAdminPasscode('super-secret-2026');

      assert.equal(isPasscodeHashed(h1), true);
      assert.notEqual(h1, h2);
      assert.deepEqual(verifyAdminPasscode('super-secret-2026', h1), {
        valid: true,
        needsRehash: false,
      });
      assert.deepEqual(verifyAdminPasscode('wrong-pass', h1), {
        valid: false,
        needsRehash: false,
      });
    });

    it('supports transparent migration of legacy plaintext passcodes without lockout', () => {
      const res = verifyAdminPasscode('admin123', 'admin123');
      assert.deepEqual(res, { valid: true, needsRehash: true });

      const bad = verifyAdminPasscode('invalid', 'admin123');
      assert.deepEqual(bad, { valid: false, needsRehash: false });
    });

    it('creates, verifies, revokes, and invalidates signed session tokens on passcode change', () => {
      const storedHash = hashAdminPasscode('pass-one');
      const token = createSessionToken(storedHash);

      const verified = verifySessionToken(token, storedHash);
      assert.ok(verified);
      assert.equal(verified.sub, 'admin');

      // Changing admin passcode immediately invalidates older session tokens
      const newHash = hashAdminPasscode('pass-two');
      assert.equal(verifySessionToken(token, newHash), null);

      // Logout revocation invalidates token even for current passcode
      revokeSessionToken(token, storedHash);
      assert.equal(verifySessionToken(token, storedHash), null);
    });

    it('enforces brute-force login rate limits and CSRF same-origin validation', () => {
      const key = `test-limit-${Date.now()}`;
      for (let i = 0; i < 3; i += 1) {
        assert.equal(checkRateLimit(key, 3, 60_000).allowed, true);
      }
      const blocked = checkRateLimit(key, 3, 60_000);
      assert.equal(blocked.allowed, false);
      assert.ok(blocked.retryAfterSec >= 1);
      resetRateLimit(key);

      const sameOriginReq = new Request('http://localhost:3000/api/cms', {
        method: 'POST',
        headers: {
          host: 'localhost:3000',
          origin: 'http://localhost:3000',
          'sec-fetch-site': 'same-origin',
        },
      });
      assert.equal(verifySameOriginRequest(sameOriginReq), true);

      const crossOriginReq = new Request('http://localhost:3000/api/cms', {
        method: 'POST',
        headers: {
          host: 'localhost:3000',
          origin: 'https://evil.example',
          'sec-fetch-site': 'cross-site',
        },
      });
      assert.equal(verifySameOriginRequest(crossOriginReq), false);
    });
  });

  describe('2. CMS Validation & Prototype Pollution Defense', () => {
    it('rejects prototype pollution keys, unknown fields, and unsafe media URLs', () => {
      const protoPayload = JSON.parse('{"__proto__": {"polluted": true}}');
      assert.equal(hasUnsafeObjectKeys(protoPayload), true);
      assert.equal(validateSiteContentPayload(protoPayload).ok, false);

      const unexpectedField = validateSiteContentPayload({ unknownSection: {} });
      assert.equal(unexpectedField.ok, false);

      const xssUrl = validateSiteContentPayload({
        general: {
          media: {
            passwordBackground: 'javascript:alert(1)',
          },
        },
      });
      assert.equal(xssUrl.ok, false);

      const traversalUrl = validateSiteContentPayload({
        fireworks: {
          photoPath: '/uploads/../../etc/passwd',
        },
      });
      assert.equal(traversalUrl.ok, false);
    });

    it('masks adminPasscode cleanly in defaults and client payloads', () => {
      assert.equal(DEFAULT_SITE_CONTENT.adminPasscode, '');
      const masked = maskSiteContent({
        ...DEFAULT_SITE_CONTENT,
        adminPasscode: 'scrypt$salt$hash',
      });
      assert.equal(masked.adminPasscode, '');
    });
  });

  describe('3. Media Path & Upload Security Validation', () => {
    it('validates local media paths and escapes CSS url() values', () => {
      assert.equal(isSafeLocalMediaUrl('/images/birthday-bg.jpg'), true);
      assert.equal(isSafeLocalMediaUrl('/uploads/Fabulous Mall Selfie Couple.webp'), true);
      assert.equal(isSafeLocalMediaUrl('https://evil.example/a.jpg'), false);
      assert.equal(isSafeLocalMediaUrl('/uploads/../secret.json'), false);
      assert.equal(isSafeLocalMediaUrl('data:text/html,<script>'), false);

      assert.equal(resolveSafeMediaUrl('javascript:alert(1)', '/images/fallback.jpg'), '/images/fallback.jpg');
      assert.equal(toSafeCssUrl('/uploads/my "quoted".jpg'), '');
      assert.equal(toSafeCssUrl('/uploads/my photo (1).jpg'), '/uploads/my photo \\(1\\).jpg');
    });

    it('checks extension + MIME compatibility and verifies magic bytes', () => {
      assert.equal(isExtensionCompatibleWithMime('.html', 'image/png'), null);
      assert.equal(isExtensionCompatibleWithMime('.svg', 'image/svg+xml'), null);
      assert.equal(isExtensionCompatibleWithMime('.png', 'image/png'), 'image');

      const fakeHtmlAsPng = Buffer.from('<html><script>alert(1)</script></html>', 'utf8');
      assert.equal(verifyFileMagicBytes(fakeHtmlAsPng, '.png'), false);

      const realPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
      assert.equal(verifyFileMagicBytes(realPng, '.png'), true);

      const realJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
      assert.equal(verifyFileMagicBytes(realJpeg, '.jpg'), true);

      assert.equal(sanitizeUploadBaseName('../../../My Cute Photo!!.png'), 'my-cute-photo-png');
    });

    it('verifies active media URLs in site-content.json resolve in public/', () => {
      const publicDir = path.join(process.cwd(), 'public');
      if (originalSiteContentRaw) {
        const parsed = mergeSiteContent(JSON.parse(originalSiteContentRaw));
        const urlsToCheck = [
          parsed.general.media.passwordBackground,
          parsed.general.media.welcomeBackground,
          parsed.general.media.puzzlePhoto,
          parsed.gift.media.photoUrl,
          parsed.fireworks.photoPath,
          ...parsed.memories.items.map((m) => (m.mediaType === 'video' ? m.video : m.image)),
        ].filter(Boolean);

        for (const rel of urlsToCheck) {
          assert.equal(
            fs.existsSync(path.join(publicDir, rel.replace(/^\//, ''))),
            true,
            `Expected public asset to exist: ${rel}`
          );
        }
      }
    });
  });

  describe('4. Atomic JSON Writes, Authorization & Upload Route Checks', () => {
    it('serializes concurrent saves atomically and creates rolling backups', async () => {
      const initial = await getSiteContent();
      await Promise.all([
        saveSiteContent({ ...initial, navigationMode: 'sequential' }),
        saveSiteContent({ ...initial, navigationMode: 'after-password' }),
      ]);

      const afterWrites = await getSiteContent();
      assert.equal(afterWrites.navigationMode, 'after-password');
      assert.equal(fs.existsSync(BACKUP_FILE), true);

      const reset = await resetSiteContent(initial.adminPasscode);
      assert.ok(reset.steps.length >= 3);
    });

    it('enforces HttpOnly cookie authorization on /api/cms and /api/upload', async () => {
      const publicGet = await cmsGet({
        cookies: { get: () => undefined },
      });
      assert.equal(publicGet.status, 200);
      const publicJson = await publicGet.json();
      assert.equal(publicJson.authenticated, false);
      assert.equal(publicJson.content.adminPasscode, '');

      const unauthPut = await cmsPut(
        new Request('http://localhost:3000/api/cms', {
          method: 'PUT',
          headers: {
            host: 'localhost:3000',
            origin: 'http://localhost:3000',
            'content-type': 'application/json',
          },
          body: JSON.stringify({ content: {} }),
        })
      );
      assert.equal(unauthPut.status, 401);

      const unauthReset = await cmsPost(
        new Request('http://localhost:3000/api/cms', {
          method: 'POST',
          headers: {
            host: 'localhost:3000',
            origin: 'http://localhost:3000',
            'content-type': 'application/json',
          },
          body: JSON.stringify({ action: 'reset' }),
        })
      );
      assert.equal(unauthReset.status, 401);

      const unauthUpload = await uploadPost(
        new Request('http://localhost:3000/api/upload', {
          method: 'POST',
          headers: {
            host: 'localhost:3000',
            origin: 'http://localhost:3000',
          },
        })
      );
      assert.equal(unauthUpload.status, 401);
    });

    it('supports login cookie issuance, authenticated PUT, upload spoof rejection, and logout revocation', async () => {
      const current = await getSiteContent();
      const loginRes = await cmsPost(
        new Request('http://localhost:3000/api/cms', {
          method: 'POST',
          headers: {
            host: 'localhost:3000',
            origin: 'http://localhost:3000',
            'content-type': 'application/json',
          },
          body: JSON.stringify({ action: 'verify', passcode: 'admin123' }),
        })
      );
      assert.equal(loginRes.status, 200);
      const loginJson = await loginRes.json();
      assert.equal(loginJson.valid, true);
      assert.equal(loginJson.content.adminPasscode, '');

      const setCookie = loginRes.headers.get('set-cookie') ?? '';
      assert.match(setCookie, /birthday_admin_session=/);
      assert.match(setCookie, /HttpOnly/i);
      const cookiePair = setCookie.split(';')[0];

      const authGet = await cmsGet(
        new Request('http://localhost:3000/api/cms', {
          headers: { cookie: cookiePair },
        })
      );
      assert.equal(authGet.status, 200);
      const authGetJson = await authGet.json();
      assert.equal(authGetJson.authenticated, true);
      assert.equal(authGetJson.content.adminPasscode, '');

      const authPut = await cmsPut(
        new Request('http://localhost:3000/api/cms', {
          method: 'PUT',
          headers: {
            host: 'localhost:3000',
            origin: 'http://localhost:3000',
            'content-type': 'application/json',
            cookie: cookiePair,
          },
          body: JSON.stringify({
            content: { navigationMode: current.navigationMode ?? 'after-password' },
          }),
        })
      );
      assert.equal(authPut.status, 200);

      const form = new FormData();
      form.append(
        'file',
        new File(['<script>alert(1)</script>'], 'xss.png', { type: 'image/png' })
      );
      const spoofUpload = await uploadPost(
        new Request('http://localhost:3000/api/upload', {
          method: 'POST',
          headers: {
            host: 'localhost:3000',
            origin: 'http://localhost:3000',
            cookie: cookiePair,
          },
          body: form,
        })
      );
      assert.equal(spoofUpload.status, 400);

      const logoutRes = await cmsPost(
        new Request('http://localhost:3000/api/cms', {
          method: 'POST',
          headers: {
            host: 'localhost:3000',
            origin: 'http://localhost:3000',
            'content-type': 'application/json',
            cookie: cookiePair,
          },
          body: JSON.stringify({ action: 'logout' }),
        })
      );
      assert.equal(logoutRes.status, 200);

      const postLogoutGet = await cmsGet(
        new Request('http://localhost:3000/api/cms', {
          headers: { cookie: cookiePair },
        })
      );
      assert.equal((await postLogoutGet.json()).authenticated, false);
    });
  });

  describe('5. Password Validation & Step Architecture', () => {
    it('validates romantic passwords case-insensitively and trims whitespace', () => {
      assert.equal(validateRomanticPassword('').isValid, false);
      assert.equal(validateRomanticPassword('wrong').isValid, false);
      assert.equal(validateRomanticPassword('  FoReVeR ').isValid, true);
      assert.equal(validateRomanticPassword('birthday').isValid, true);
    });

    it('scales quiz score messages accurately for custom question counts (e.g. 18/18)', () => {
      assert.equal(
        resolveQuizScoreMessage(18, 18),
        'Perfect, you still remember every little moment we shared.❤️'
      );
      assert.equal(
        resolveQuizScoreMessage(17, 18),
        'Awww! You Know Us So Well! 💕'
      );
      assert.equal(
        resolveQuizScoreMessage(0, 18),
        "Don't Worry! Our Story Is Just Getting Started! ❤️"
      );
      assert.equal(
        resolveQuizScoreMessage(10, 10),
        'Perfect, you still remember every little moment we shared.❤️'
      );
    });

    it('keeps default step ordering intact and reorders arrays without mutation', () => {
      assert.equal(STEP_DEFINITIONS.length, 10);
      assert.equal(STEP_DEFINITIONS[0].id, 'password');
      assert.equal(STEP_DEFINITIONS[STEP_DEFINITIONS.length - 1].id, 'thankyou');

      const src = ['a', 'b', 'c'];
      const reordered = reorderArrayItem(src, 0, 1);
      assert.deepEqual(reordered, ['b', 'a', 'c']);
      assert.deepEqual(src, ['a', 'b', 'c']);
    });

    it('detects MIME types, derives poster paths, and flags incompatible video codecs', () => {
      assert.equal(getVideoMimeType('/videos/optimized/clip.mp4'), 'video/mp4');
      assert.equal(getVideoMimeType('/uploads/clip.webm'), 'video/webm');
      assert.equal(getVideoMimeType('/uploads/clip.mov'), 'video/quicktime');
      assert.equal(
        derivePosterUrl('/videos/optimized/VID_20261224_042151_293_bsl.mp4'),
        '/videos/posters/VID_20261224_042151_293_bsl.webp'
      );

      assert.equal(
        needsWebCompatibilityConversion(
          {
            codec: 'hevc',
            pixelFormat: 'yuv420p',
            audioCodec: 'aac',
            width: 1080,
            height: 1920,
            durationSec: 40,
            bitrateKbps: 350,
            hasFastStart: false,
            isValidContainer: true,
          },
          '.mp4',
          1_800_000
        ).convert,
        true
      );

      assert.equal(
        needsWebCompatibilityConversion(
          {
            codec: 'h264',
            pixelFormat: 'yuv420p',
            audioCodec: 'aac',
            width: 544,
            height: 960,
            durationSec: 5,
            bitrateKbps: 760,
            hasFastStart: true,
            isValidContainer: true,
          },
          '.mp4',
          450_000
        ).convert,
        false
      );
    });
  });
});
