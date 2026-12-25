export const IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
]);

export const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm', '.mov', '.m4v']);

export const AUDIO_EXTENSIONS = new Set(['.mp3', '.wav', '.ogg', '.m4a']);

export const PUBLIC_MEDIA_DIRECTORIES = [
  'uploads',
  'memories',
  'gifts',
  'videos',
  'videos/optimized',
  'audio',
  'images',
] as const;

export const UPLOAD_LIMITS = {
  MAX_IMAGE_BYTES: 10 * 1024 * 1024,
  MAX_VIDEO_BYTES: 80 * 1024 * 1024,
  MAX_AUDIO_BYTES: 25 * 1024 * 1024,
  MAX_JSON_BODY_BYTES: 2 * 1024 * 1024,
} as const;

export const ADMIN_AUTH_CONFIG = {
  COOKIE_NAME: 'birthday_admin_session',
  SESSION_TTL_SECONDS: 60 * 60 * 12, // 12 hours
  MIN_PASSCODE_LENGTH: 4,
  MAX_PASSCODE_LENGTH: 128,
  LOGIN_RATE_LIMIT_MAX: 8,
  LOGIN_RATE_LIMIT_WINDOW_MS: 15 * 60 * 1000,
  WRITE_RATE_LIMIT_MAX: 60,
  WRITE_RATE_LIMIT_WINDOW_MS: 5 * 60 * 1000,
} as const;
