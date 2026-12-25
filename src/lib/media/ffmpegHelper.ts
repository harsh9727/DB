import fs from 'fs';
import path from 'path';
import { execFile, execFileSync } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export interface VideoInspection {
  codec: string | null;
  pixelFormat: string | null;
  audioCodec: string | null;
  width: number;
  height: number;
  durationSec: number;
  bitrateKbps: number;
  hasFastStart: boolean;
  isValidContainer: boolean;
}

/**
 * Resolves an available FFmpeg binary across env, pnpm dlx cache, node_modules, or PATH.
 */
export function resolveFfmpegBinary(): string | null {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH;
  }

  try {
    const out = execFileSync(
      process.execPath,
      ['-e', "const p = require('ffmpeg-static'); if (p) console.log(p);"],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    ).trim();
    if (out && fs.existsSync(out)) {
      return out;
    }
  } catch {
    // Not installed directly in project node_modules
  }

  if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
    const dlxRoot = path.join(process.env.LOCALAPPDATA, 'pnpm-cache', 'dlx');
    if (fs.existsSync(dlxRoot)) {
      for (const hashDir of fs.readdirSync(dlxRoot)) {
        const hashPath = path.join(dlxRoot, hashDir);
        if (!fs.statSync(hashPath).isDirectory()) continue;
        for (const subDir of fs.readdirSync(hashPath)) {
          const candidate = path.join(
            hashPath,
            subDir,
            'node_modules',
            'ffmpeg-static',
            'ffmpeg.exe'
          );
          if (fs.existsSync(candidate)) {
            return candidate;
          }
        }
      }
    }
  }

  try {
    const cmd = process.platform === 'win32' ? 'where.exe' : 'which';
    const found = execFileSync(cmd, ['ffmpeg'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .split(/\r?\n/)
      .map((s) => s.trim())
      .find(Boolean);
    if (found && fs.existsSync(found)) {
      return found;
    }
  } catch {
    // Not on PATH
  }

  return null;
}

function checkMoovInHead(filePath: string): boolean {
  try {
    const stat = fs.statSync(filePath);
    if (stat.size < 16) return false;
    const sampleSize = Math.min(stat.size, 131072);
    const buf = Buffer.alloc(sampleSize);
    const fd = fs.openSync(filePath, 'r');
    try {
      fs.readSync(fd, buf, 0, sampleSize, 0);
    } finally {
      fs.closeSync(fd);
    }
    const moovIdx = buf.indexOf('moov');
    if (moovIdx === -1) return false;
    const mdatIdx = buf.indexOf('mdat');
    return mdatIdx === -1 || moovIdx < mdatIdx;
  } catch {
    return false;
  }
}

export function parseFfmpegProbeOutput(stderr: string, filePath: string): VideoInspection {
  const durationMatch = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(stderr);
  let durationSec = 0;
  if (durationMatch) {
    durationSec =
      Number(durationMatch[1]) * 3600 +
      Number(durationMatch[2]) * 60 +
      Number(durationMatch[3]);
  }

  const bitrateMatch = /bitrate:\s*(\d+)\s*kb\/s/i.exec(stderr);
  const bitrateKbps = bitrateMatch ? Number(bitrateMatch[1]) : 0;

  const videoLine = stderr
    .split(/\r?\n/)
    .find((line) => /Stream #\d+:\d+.*Video:/i.test(line));
  const audioLine = stderr
    .split(/\r?\n/)
    .find((line) => /Stream #\d+:\d+.*Audio:/i.test(line));

  let codec: string | null = null;
  let pixelFormat: string | null = null;
  let width = 0;
  let height = 0;

  if (videoLine) {
    const codecMatch = /Video:\s*([a-z0-9_]+)/i.exec(videoLine);
    codec = codecMatch ? codecMatch[1].toLowerCase() : null;

    const pixMatch = /Video:[^,]+,\s*([a-z0-9_]+)/i.exec(videoLine);
    pixelFormat = pixMatch ? pixMatch[1].toLowerCase() : null;

    const dimMatch = /,\s*(\d{2,5})x(\d{2,5})(?:[\s,]|$)/.exec(videoLine);
    if (dimMatch) {
      width = Number(dimMatch[1]);
      height = Number(dimMatch[2]);
    }
  }

  let audioCodec: string | null = null;
  if (audioLine) {
    const aMatch = /Audio:\s*([a-z0-9_]+)/i.exec(audioLine);
    audioCodec = aMatch ? aMatch[1].toLowerCase() : null;
  }

  const isValidContainer =
    Boolean(codec) &&
    width > 0 &&
    height > 0 &&
    !/moov atom not found|Invalid data found/i.test(stderr);

  return {
    codec,
    pixelFormat,
    audioCodec,
    width,
    height,
    durationSec,
    bitrateKbps,
    hasFastStart: checkMoovInHead(filePath),
    isValidContainer,
  };
}

export async function inspectVideoFile(
  filePath: string,
  ffmpegBin: string
): Promise<VideoInspection> {
  let stderr = '';
  try {
    await execFileAsync(ffmpegBin, ['-i', filePath], { maxBuffer: 2 * 1024 * 1024 });
  } catch (err) {
    const execErr = err as { stderr?: string };
    stderr = execErr.stderr ?? '';
  }
  return parseFfmpegProbeOutput(stderr, filePath);
}

export function needsWebCompatibilityConversion(
  meta: VideoInspection,
  ext: string,
  fileBytes: number
): { convert: boolean; reason: string } {
  const lowerExt = ext.toLowerCase();
  if (!meta.isValidContainer) {
    return { convert: false, reason: 'Invalid container' };
  }
  if (lowerExt !== '.mp4') {
    return { convert: true, reason: `Non-MP4 container (${lowerExt})` };
  }
  if (meta.codec !== 'h264') {
    return { convert: true, reason: `Incompatible codec (${meta.codec ?? 'unknown'})` };
  }
  if (meta.pixelFormat && meta.pixelFormat !== 'yuv420p') {
    return { convert: true, reason: `Non-standard pixel format (${meta.pixelFormat})` };
  }
  if (!meta.hasFastStart) {
    return { convert: true, reason: 'Missing faststart (moov atom not at beginning)' };
  }
  if (meta.audioCodec && meta.audioCodec !== 'aac' && meta.audioCodec !== 'mp3') {
    return { convert: true, reason: `Audio codec (${meta.audioCodec}) -> AAC` };
  }
  if (Math.min(meta.width, meta.height) > 720 && fileBytes > 2.2 * 1024 * 1024) {
    return { convert: true, reason: `High resolution/size (${meta.width}x${meta.height})` };
  }
  return { convert: false, reason: 'Already H.264 / AAC / yuv420p / faststart' };
}

/**
 * Transcodes input media to web-universal MP4 (H.264 + AAC + yuv420p + faststart)
 * while capping portrait/landscape short side at 720px and preserving aspect ratio.
 */
export async function transcodeToCompatibleMp4(options: {
  ffmpegBin: string;
  inputPath: string;
  outputPath: string;
  crf?: number;
  hasAudio?: boolean;
}): Promise<boolean> {
  const crf = String(options.crf ?? 24);
  const args = [
    '-y',
    '-i',
    options.inputPath,
    '-c:v',
    'libx264',
    '-profile:v',
    'high',
    '-level',
    '4.1',
    '-preset',
    'medium',
    '-crf',
    crf,
    '-pix_fmt',
    'yuv420p',
    // Scale down only if short edge exceeds 720px; preserve exact original aspect ratio & even dims
    '-vf',
    "scale='if(gte(iw,ih),-2,min(720,iw))':'if(gte(iw,ih),min(720,ih),-2)'",
    '-movflags',
    '+faststart',
  ];

  if (options.hasAudio !== false) {
    args.push('-c:a', 'aac', '-b:a', '96k', '-ac', '2');
  } else {
    args.push('-an');
  }

  args.push(options.outputPath);

  await execFileAsync(options.ffmpegBin, args, { maxBuffer: 4 * 1024 * 1024 });

  // Verify output decodes cleanly and is valid H.264 faststart MP4
  await execFileAsync(
    options.ffmpegBin,
    ['-v', 'error', '-i', options.outputPath, '-t', '2', '-f', 'null', '-'],
    { maxBuffer: 2 * 1024 * 1024 }
  );

  const outMeta = await inspectVideoFile(options.outputPath, options.ffmpegBin);
  return outMeta.isValidContainer && outMeta.codec === 'h264' && outMeta.hasFastStart;
}

/**
 * Extracts a crisp WebP poster frame for progressive thumbnail rendering before video playback.
 */
export async function generateVideoPoster(options: {
  ffmpegBin: string;
  inputPath: string;
  posterPath: string;
}): Promise<boolean> {
  try {
    await execFileAsync(
      options.ffmpegBin,
      [
        '-y',
        '-ss',
        '0.35',
        '-i',
        options.inputPath,
        '-vframes',
        '1',
        '-vf',
        "scale='min(720,iw)':-2",
        '-q:v',
        '80',
        options.posterPath,
      ],
      { maxBuffer: 2 * 1024 * 1024 }
    );
    return fs.existsSync(options.posterPath) && fs.statSync(options.posterPath).size > 256;
  } catch {
    return false;
  }
}
