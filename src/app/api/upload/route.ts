import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { getSiteContent, listPublicMedia } from '@/lib/cms/cmsServer';

export const dynamic = 'force-dynamic';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 80 * 1024 * 1024;
const MAX_AUDIO_BYTES = 25 * 1024 * 1024;

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm', '.mov', '.m4v']);
const AUDIO_EXTENSIONS = new Set(['.mp3', '.wav', '.ogg', '.m4a']);

export async function POST(request: NextRequest) {
  try {
    const existing = await getSiteContent();
    const headerPasscode = request.headers.get('x-admin-passcode')?.trim() ?? '';

    if (headerPasscode !== existing.adminPasscode) {
      return NextResponse.json(
        { error: 'Unauthorized: invalid admin passcode.' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const fileEntry = formData.get('file');

    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        { error: 'No media file provided.' },
        { status: 400 }
      );
    }

    const originalExt = path.extname(fileEntry.name).toLowerCase();
    const mime = fileEntry.type.toLowerCase();

    const isVideo = VIDEO_EXTENSIONS.has(originalExt) || mime.startsWith('video/');
    const isAudio = AUDIO_EXTENSIONS.has(originalExt) || mime.startsWith('audio/');
    const isImage = IMAGE_EXTENSIONS.has(originalExt) || mime.startsWith('image/');

    if (!isImage && !isVideo && !isAudio) {
      return NextResponse.json(
        { error: 'Unsupported file type. Upload an image, video, or audio file.' },
        { status: 400 }
      );
    }

    const maxAllowed = isVideo
      ? MAX_VIDEO_BYTES
      : isAudio
      ? MAX_AUDIO_BYTES
      : MAX_IMAGE_BYTES;

    if (fileEntry.size === 0 || fileEntry.size > maxAllowed) {
      const limitLabel = isVideo ? '80 MB' : isAudio ? '25 MB' : '10 MB';
      return NextResponse.json(
        { error: `File must be between 1 byte and ${limitLabel}.` },
        { status: 400 }
      );
    }

    const fallbackExt = isVideo ? '.mp4' : isAudio ? '.mp3' : '.jpg';
    const safeExt = originalExt || fallbackExt;

    const baseName = path
      .basename(fileEntry.name, originalExt)
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);

    const fileName = `${Date.now()}-${baseName || 'upload'}${safeExt}`;
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadsDir, { recursive: true });

    const arrayBuffer = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    await fs.writeFile(path.join(uploadsDir, fileName), buffer);

    const mediaAssets = await listPublicMedia();

    return NextResponse.json({
      ok: true,
      url: `/uploads/${fileName}`,
      mediaImages: mediaAssets.images,
      mediaAssets,
    });
  } catch (error) {
    console.error('POST /api/upload failed:', error);
    return NextResponse.json(
      { error: 'Failed to upload media file.' },
      { status: 500 }
    );
  }
}
