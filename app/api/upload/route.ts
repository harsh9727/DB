import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { getSiteContent, listPublicImages } from '@/lib/cms-server';

export const dynamic = 'force-dynamic';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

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
        { error: 'No image file provided.' },
        { status: 400 }
      );
    }

    if (fileEntry.size === 0 || fileEntry.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'File must be between 1 byte and 10 MB.' },
        { status: 400 }
      );
    }

    const originalExt = path.extname(fileEntry.name).toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(originalExt) ? originalExt : '.jpg';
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

    const mediaImages = await listPublicImages();

    return NextResponse.json({
      ok: true,
      url: `/uploads/${fileName}`,
      mediaImages,
    });
  } catch (error) {
    console.error('POST /api/upload failed:', error);
    return NextResponse.json(
      { error: 'Failed to upload image.' },
      { status: 500 }
    );
  }
}
