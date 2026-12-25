import crypto from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import {
  AUDIO_EXTENSIONS,
  IMAGE_EXTENSIONS,
  PUBLIC_MEDIA_DIRECTORIES,
  VIDEO_EXTENSIONS,
} from '@/config/app.config';
import {
  getServerDefaultAdminPasscode,
  hashAdminPasscode,
  isPasscodeHashed,
} from '@/lib/security/passcodeHash';
import type { PublicMediaAssets } from '@/types/shared.types';
import {
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
  type SiteContentConfig,
} from './siteContentSchema';

const DATA_DIR = path.join(process.cwd(), 'data');
const CONTENT_FILE = path.join(DATA_DIR, 'site-content.json');
const BACKUP_FILE = path.join(DATA_DIR, 'site-content.bak.json');
const PUBLIC_DIR = path.join(process.cwd(), 'public');

// Serialize disk writes within this Node process to prevent concurrent write corruption
let writeQueue: Promise<unknown> = Promise.resolve();

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.catch(() => {});
  return next;
}

async function atomicWriteJson(targetPath: string, data: unknown): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const serialized = JSON.stringify(data, null, 2);

  // Maintain single rolling backup when replacing an existing valid file
  try {
    const existingRaw = await fs.readFile(targetPath, 'utf-8');
    JSON.parse(existingRaw);
    await fs.writeFile(BACKUP_FILE, existingRaw, 'utf-8');
  } catch {
    // No valid existing file to back up
  }

  const tempFile = path.join(
    DATA_DIR,
    `.site-content.${process.pid}.${crypto.randomUUID().slice(0, 8)}.tmp`
  );

  try {
    await fs.writeFile(tempFile, serialized, { encoding: 'utf-8', mode: 0o600 });
    await fs.rename(tempFile, targetPath);
  } catch (err) {
    await fs.unlink(tempFile).catch(() => {});
    throw err;
  }
}

async function readJsonFileSafe(filePath: string): Promise<Partial<SiteContentConfig> | null> {
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Partial<SiteContentConfig>;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Strips sensitive `adminPasscode` material before returning data to any client,
 * SSR page prop, or API consumer.
 */
export function maskSiteContent(content: SiteContentConfig): SiteContentConfig {
  return {
    ...content,
    adminPasscode: '',
  };
}

/**
 * Reads persisted CMS data from `data/site-content.json` with backup recovery.
 * Initializes factory defaults safely only when neither file exists yet.
 */
export async function getSiteContent(): Promise<SiteContentConfig> {
  const primary = await readJsonFileSafe(CONTENT_FILE);
  if (primary) {
    return mergeSiteContent(primary);
  }

  const backup = await readJsonFileSafe(BACKUP_FILE);
  if (backup) {
    return mergeSiteContent(backup);
  }

  // First boot when file does not exist yet
  const fresh = structuredClone(DEFAULT_SITE_CONTENT);
  fresh.adminPasscode = hashAdminPasscode(getServerDefaultAdminPasscode());
  return fresh;
}

/**
 * Persists a validated `SiteContentConfig` atomically to `data/site-content.json`,
 * ensuring stored passcodes are scrypt-hashed and backups are preserved.
 */
export function saveSiteContent(
  nextContent: Partial<SiteContentConfig>
): Promise<SiteContentConfig> {
  return enqueueWrite(async () => {
    const merged = mergeSiteContent(nextContent);
    if (!merged.adminPasscode) {
      merged.adminPasscode = hashAdminPasscode(getServerDefaultAdminPasscode());
    } else if (!isPasscodeHashed(merged.adminPasscode)) {
      merged.adminPasscode = hashAdminPasscode(merged.adminPasscode);
    }

    await atomicWriteJson(CONTENT_FILE, merged);
    return merged;
  });
}

/**
 * Restores `data/site-content.json` back to factory content defaults while
 * preserving an already-configured hashed admin passcode when provided.
 */
export function resetSiteContent(preserveHashedPasscode?: string): Promise<SiteContentConfig> {
  return enqueueWrite(async () => {
    const fresh = structuredClone(DEFAULT_SITE_CONTENT);
    if (preserveHashedPasscode && preserveHashedPasscode.trim().length > 0) {
      fresh.adminPasscode = isPasscodeHashed(preserveHashedPasscode)
        ? preserveHashedPasscode
        : hashAdminPasscode(preserveHashedPasscode);
    } else {
      fresh.adminPasscode = hashAdminPasscode(getServerDefaultAdminPasscode());
    }

    await atomicWriteJson(CONTENT_FILE, fresh);
    return fresh;
  });
}

/**
 * Lists local images, videos, and audio files available across approved `public/` folders.
 */
export async function listPublicMedia(): Promise<PublicMediaAssets> {
  const images: string[] = [];
  const videos: string[] = [];
  const audios: string[] = [];

  for (const folder of PUBLIC_MEDIA_DIRECTORIES) {
    const absDir = path.join(PUBLIC_DIR, folder);
    try {
      const entries = await fs.readdir(absDir, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isFile()) continue;
        const ext = path.extname(entry.name).toLowerCase();
        const url = `/${folder}/${entry.name}`;
        if (IMAGE_EXTENSIONS.has(ext)) {
          images.push(url);
        } else if (VIDEO_EXTENSIONS.has(ext)) {
          try {
            const stat = await fs.stat(path.join(absDir, entry.name));
            // Skip invalid/empty placeholder video stubs (< 1 KB) in Media Picker
            if (stat.size >= 1024) {
              videos.push(url);
            }
          } catch {
            // Skip unreadable entries
          }
        } else if (AUDIO_EXTENSIONS.has(ext)) {
          audios.push(url);
        }
      }
    } catch {
      // Directory may not exist yet
    }
  }

  return { images, videos, audios };
}
