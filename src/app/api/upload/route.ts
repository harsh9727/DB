import crypto from 'crypto';
import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import type { NextRequest } from 'next/server';
import sharp from 'sharp';
import { ADMIN_AUTH_CONFIG, UPLOAD_LIMITS } from '@/config/app.config';
import { getSiteContent, listPublicMedia } from '@/lib/cms/cmsServer';
import {
  generateVideoPoster,
  inspectVideoFile,
  needsWebCompatibilityConversion,
  resolveFfmpegBinary,
  transcodeToCompatibleMp4,
} from '@/lib/media/ffmpegHelper';
import {
  isExtensionCompatibleWithMime,
  sanitizeUploadBaseName,
} from '@/lib/media/mediaTypes';
import { verifySameOriginRequest } from '@/lib/security/csrf';
import { verifyFileMagicBytes } from '@/lib/security/magicBytes';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimiter';
import { isAdminRequestAuthenticated } from '@/lib/security/sessionCookie';
import { apiError, apiSuccess } from '@/lib/utils/apiResponse';
import type { UploadSuccessResponse } from '@/types/shared.types';

export const dynamic = 'force-dynamic';

const MAX_IMAGE_PIXELS = 40_000_000;
const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');
const VIDEO_POSTERS_DIR = path.join(process.cwd(), 'public', 'videos', 'posters');

export async function POST(request: NextRequest) {
  let writtenFilePath: string | null = null;
  let tempInputPath: string | null = null;
  let tempOutputPath: string | null = null;

  try {
    if (!verifySameOriginRequest(request)) {
      return apiError('Forbidden: cross-origin upload rejected.', 403);
    }

    const clientIp = getClientIp(request);
    const uploadRate = checkRateLimit(
      `cms-upload:${clientIp}`,
      ADMIN_AUTH_CONFIG.WRITE_RATE_LIMIT_MAX,
      ADMIN_AUTH_CONFIG.WRITE_RATE_LIMIT_WINDOW_MS
    );
    if (!uploadRate.allowed) {
      return apiError('Too many upload requests. Please wait a moment.', 429, {
        retryAfterSec: uploadRate.retryAfterSec,
      });
    }

    const existing = await getSiteContent();
    if (!isAdminRequestAuthenticated(request, existing.adminPasscode)) {
      return apiError('Unauthorized: admin session expired or missing.', 401);
    }

    const reqType = request.headers.get('content-type')?.toLowerCase() ?? '';
    if (!reqType.includes('multipart/form-data')) {
      return apiError('Invalid request content type. Expected multipart/form-data.', 415);
    }

    const formData = await request.formData();
    const fileEntry = formData.get('file');

    if (!(fileEntry instanceof File)) {
      return apiError('No media file provided.', 400);
    }

    const originalExt = path.extname(fileEntry.name).toLowerCase();
    const mime = fileEntry.type.toLowerCase();

    const mediaKind = isExtensionCompatibleWithMime(originalExt, mime);
    if (!mediaKind) {
      return apiError(
        'Unsupported or mismatched file extension/MIME type. Upload a valid JPG, PNG, WEBP, GIF, MP4, WEBM, MOV, MP3, WAV, OGG, or M4A file.',
        400
      );
    }

    const maxAllowed =
      mediaKind === 'video'
        ? UPLOAD_LIMITS.MAX_VIDEO_BYTES
        : mediaKind === 'audio'
        ? UPLOAD_LIMITS.MAX_AUDIO_BYTES
        : UPLOAD_LIMITS.MAX_IMAGE_BYTES;

    if (fileEntry.size === 0 || fileEntry.size > maxAllowed) {
      const limitLabel =
        mediaKind === 'video' ? '80 MB' : mediaKind === 'audio' ? '25 MB' : '10 MB';
      return apiError(`File must be between 1 byte and ${limitLabel}.`, 400);
    }

    const arrayBuffer = await fileEntry.arrayBuffer();
    let buffer: Buffer = Buffer.from(arrayBuffer);

    if (!verifyFileMagicBytes(buffer, originalExt)) {
      return apiError(
        'File signature does not match the claimed file extension.',
        400
      );
    }

    let finalExt = originalExt;
    const baseName = sanitizeUploadBaseName(path.basename(fileEntry.name, originalExt));
    const uniqueSuffix = crypto.randomUUID().slice(0, 8);
    const stamp = Date.now();

    // Validate & compress uploaded images cleanly (preserving animated GIFs)
    if (mediaKind === 'image' && originalExt !== '.gif') {
      try {
        const meta = await sharp(buffer, { limitInputPixels: MAX_IMAGE_PIXELS }).metadata();
        let pipeline = sharp(buffer, { limitInputPixels: MAX_IMAGE_PIXELS }).rotate();
        const maxDim = 1400;

        if ((meta.width && meta.width > maxDim) || (meta.height && meta.height > maxDim)) {
          pipeline = pipeline.resize(maxDim, maxDim, {
            fit: 'inside',
            withoutEnlargement: true,
          });
        }

        if (originalExt === '.png' && !meta.hasAlpha) {
          const webpBuf = await pipeline.webp({ quality: 82, effort: 5 }).toBuffer();
          if (webpBuf.length < buffer.length) {
            buffer = webpBuf;
            finalExt = '.webp';
          }
        } else if (originalExt === '.jpg' || originalExt === '.jpeg') {
          const jpgBuf = await pipeline
            .jpeg({ quality: 78, mozjpeg: true, progressive: true })
            .toBuffer();
          if (jpgBuf.length < buffer.length) {
            buffer = jpgBuf;
          }
        } else if (originalExt === '.webp') {
          const webpBuf = await pipeline.webp({ quality: 82, effort: 5 }).toBuffer();
          if (webpBuf.length < buffer.length) {
            buffer = webpBuf;
          }
        } else if (originalExt === '.png') {
          const pngBuf = await pipeline
            .png({ compressionLevel: 9, palette: true, quality: 85, effort: 10 })
            .toBuffer();
          if (pngBuf.length < buffer.length) {
            buffer = pngBuf;
          }
        }
      } catch {
        return apiError(
          'Uploaded image could not be safely decoded or exceeds pixel bounds.',
          400
        );
      }
    }

    // Automatically convert incompatible uploaded phone videos (e.g. HEVC / MOV / non-faststart)
    // to H.264 + AAC + yuv420p + faststart and generate a WebP poster image.
    if (mediaKind === 'video') {
      const ffmpegBin = resolveFfmpegBinary();
      if (ffmpegBin) {
        try {
          tempInputPath = path.join(
            os.tmpdir(),
            `db-upload-in-${stamp}-${uniqueSuffix}${originalExt}`
          );
          await fs.writeFile(tempInputPath, buffer);

          const meta = await inspectVideoFile(tempInputPath, ffmpegBin);
          if (!meta.isValidContainer) {
            return apiError('Uploaded video file appears corrupted or unreadable.', 400);
          }

          const compat = needsWebCompatibilityConversion(meta, originalExt, buffer.length);
          if (compat.convert) {
            tempOutputPath = path.join(
              os.tmpdir(),
              `db-upload-out-${stamp}-${uniqueSuffix}.mp4`
            );
            const ok = await transcodeToCompatibleMp4({
              ffmpegBin,
              inputPath: tempInputPath,
              outputPath: tempOutputPath,
              crf: 24,
              hasAudio: Boolean(meta.audioCodec),
            });
            if (ok) {
              buffer = await fs.readFile(tempOutputPath);
              finalExt = '.mp4';
            }
          }

          await fs.mkdir(VIDEO_POSTERS_DIR, { recursive: true });
          const posterFileName = `${stamp}-${uniqueSuffix}-${baseName}.webp`;
          await generateVideoPoster({
            ffmpegBin,
            inputPath: tempOutputPath ?? tempInputPath,
            posterPath: path.join(VIDEO_POSTERS_DIR, posterFileName),
          });
        } catch {
          // Keep original validated buffer if FFmpeg transcode fails gracefully
        }
      }
    }

    const fileName = `${stamp}-${uniqueSuffix}-${baseName}${finalExt}`;
    const resolvedTarget = path.resolve(UPLOADS_DIR, fileName);
    if (!resolvedTarget.startsWith(UPLOADS_DIR + path.sep)) {
      return apiError('Invalid target file path.', 400);
    }

    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    writtenFilePath = resolvedTarget;
    // `wx` flag prevents overwriting any existing file
    await fs.writeFile(resolvedTarget, buffer, { flag: 'wx' });

    const mediaAssets = await listPublicMedia();
    return apiSuccess<UploadSuccessResponse>({
      ok: true,
      url: `/uploads/${fileName}`,
      mediaAssets,
    });
  } catch {
    if (writtenFilePath) {
      await fs.unlink(writtenFilePath).catch(() => {});
    }
    return apiError('Failed to upload media file.', 500);
  } finally {
    if (tempInputPath) {
      await fs.unlink(tempInputPath).catch(() => {});
    }
    if (tempOutputPath) {
      await fs.unlink(tempOutputPath).catch(() => {});
    }
  }
}
