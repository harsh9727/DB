import { promises as fs } from 'fs';
import path from 'path';
import {
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
  type SiteContentConfig,
} from './site-content-schema';

const DATA_DIR = path.join(process.cwd(), 'data');
const CONTENT_FILE = path.join(DATA_DIR, 'site-content.json');
const PUBLIC_DIR = path.join(process.cwd(), 'public');

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm', '.mov', '.m4v']);
const AUDIO_EXTENSIONS = new Set(['.mp3', '.wav', '.ogg', '.m4a']);

export interface PublicMediaAssets {
  images: string[];
  videos: string[];
  audios: string[];
}

/**
 * Reads persisted CMS data from `data/site-content.json`, returning defaults
 * seamlessly if no file has been saved yet.
 */
export async function getSiteContent(): Promise<SiteContentConfig> {
  try {
    const raw = await fs.readFile(CONTENT_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<SiteContentConfig>;
    return mergeSiteContent(parsed);
  } catch {
    return structuredClone(DEFAULT_SITE_CONTENT);
  }
}

/**
 * Persists a validated `SiteContentConfig` to `data/site-content.json`.
 */
export async function saveSiteContent(
  nextContent: Partial<SiteContentConfig>
): Promise<SiteContentConfig> {
  const merged = mergeSiteContent(nextContent);
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(CONTENT_FILE, JSON.stringify(merged, null, 2), 'utf-8');
  return merged;
}

/**
 * Restores `data/site-content.json` back to factory defaults.
 */
export async function resetSiteContent(): Promise<SiteContentConfig> {
  const fresh = structuredClone(DEFAULT_SITE_CONTENT);
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(CONTENT_FILE, JSON.stringify(fresh, null, 2), 'utf-8');
  return fresh;
}

/**
 * Lists local images, videos, and audio files available across `public/`.
 */
export async function listPublicMedia(): Promise<PublicMediaAssets> {
  const targetDirs = ['uploads', 'memories', 'gifts', 'videos', 'audio', 'images'];
  const images: string[] = [];
  const videos: string[] = [];
  const audios: string[] = [];

  for (const folder of targetDirs) {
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
          videos.push(url);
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

/**
 * Convenience helper for listing only image URLs.
 */
export async function listPublicImages(): Promise<string[]> {
  const media = await listPublicMedia();
  return media.images;
}
