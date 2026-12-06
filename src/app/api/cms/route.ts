import { NextRequest, NextResponse } from 'next/server';
import {
  getSiteContent,
  listPublicMedia,
  resetSiteContent,
  saveSiteContent,
} from '@/lib/cms/cmsServer';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';

export const dynamic = 'force-dynamic';

function maskPasscode(content: SiteContentConfig): SiteContentConfig {
  return {
    ...content,
    adminPasscode: '',
  };
}

export async function GET(request: NextRequest) {
  try {
    const content = await getSiteContent();
    const headerPasscode = request.headers.get('x-admin-passcode')?.trim() ?? '';
    const isAdmin = headerPasscode.length > 0 && headerPasscode === content.adminPasscode;

    if (isAdmin) {
      const mediaAssets = await listPublicMedia();
      return NextResponse.json({
        content,
        mediaImages: mediaAssets.images,
        mediaAssets,
      });
    }

    return NextResponse.json({
      content: maskPasscode(content),
    });
  } catch (error) {
    console.error('GET /api/cms failed:', error);
    return NextResponse.json(
      { error: 'Failed to load site content.' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const existing = await getSiteContent();
    const headerPasscode = request.headers.get('x-admin-passcode')?.trim() ?? '';

    if (headerPasscode !== existing.adminPasscode) {
      return NextResponse.json(
        { error: 'Unauthorized: invalid admin passcode.' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      content?: Partial<SiteContentConfig>;
      newAdminPasscode?: string;
    };

    if (!body?.content) {
      return NextResponse.json(
        { error: 'Missing content payload.' },
        { status: 400 }
      );
    }

    const nextPayload: Partial<SiteContentConfig> = {
      ...body.content,
      adminPasscode:
        typeof body.newAdminPasscode === 'string' &&
        body.newAdminPasscode.trim().length > 0
          ? body.newAdminPasscode.trim()
          : existing.adminPasscode,
    };

    const saved = await saveSiteContent(nextPayload);
    const mediaAssets = await listPublicMedia();

    return NextResponse.json({
      ok: true,
      content: saved,
      mediaImages: mediaAssets.images,
      mediaAssets,
    });
  } catch (error) {
    console.error('PUT /api/cms failed:', error);
    return NextResponse.json(
      { error: 'Failed to save site content.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const existing = await getSiteContent();
    const body = (await request.json()) as {
      action?: 'verify' | 'reset';
      passcode?: string;
    };

    if (body.action === 'verify') {
      const candidate = body.passcode?.trim() ?? '';
      const valid = candidate.length > 0 && candidate === existing.adminPasscode;
      if (!valid) {
        return NextResponse.json({ valid: false }, { status: 401 });
      }
      const mediaAssets = await listPublicMedia();
      return NextResponse.json({
        valid: true,
        content: existing,
        mediaImages: mediaAssets.images,
        mediaAssets,
      });
    }

    if (body.action === 'reset') {
      const headerPasscode = request.headers.get('x-admin-passcode')?.trim() ?? '';
      if (headerPasscode !== existing.adminPasscode) {
        return NextResponse.json(
          { error: 'Unauthorized: invalid admin passcode.' },
          { status: 401 }
        );
      }

      const fresh = await resetSiteContent();
      const mediaAssets = await listPublicMedia();
      return NextResponse.json({
        ok: true,
        content: fresh,
        mediaImages: mediaAssets.images,
        mediaAssets,
      });
    }

    return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
  } catch (error) {
    console.error('POST /api/cms failed:', error);
    return NextResponse.json(
      { error: 'Failed to process request.' },
      { status: 500 }
    );
  }
}
