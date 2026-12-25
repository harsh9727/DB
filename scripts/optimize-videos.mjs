import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

const ROOT_DIR = process.cwd();
const UPLOADS_DIR = path.join(ROOT_DIR, 'public', 'uploads');
const ORIGINAL_DIR = path.join(ROOT_DIR, 'public', 'videos', 'original');
const OPTIMIZED_DIR = path.join(ROOT_DIR, 'public', 'videos', 'optimized');
const POSTERS_DIR = path.join(ROOT_DIR, 'public', 'videos', 'posters');
const SITE_CONTENT_PATH = path.join(ROOT_DIR, 'data', 'site-content.json');

const VIDEO_EXTS = new Set(['.mp4', '.mov', '.webm', '.m4v']);

function resolveFfmpegBinary() {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH;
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
    const out = execFileSync(cmd, ['ffmpeg'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .split(/\r?\n/)
      .map((s) => s.trim())
      .find(Boolean);
    if (out && fs.existsSync(out)) return out;
  } catch {
    // Ignore
  }
  return null;
}

function checkMoovInHead(filePath) {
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
}

function inspectVideo(filePath, ffmpegBin) {
  let stderr = '';
  try {
    execFileSync(ffmpegBin, ['-i', filePath], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (err) {
    stderr = (err.stderr || '').toString();
  }

  const durationMatch = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(stderr);
  const durationSec = durationMatch
    ? Number(durationMatch[1]) * 3600 +
      Number(durationMatch[2]) * 60 +
      Number(durationMatch[3])
    : 0;

  const videoLine = stderr
    .split(/\r?\n/)
    .find((l) => /Stream #\d+:\d+.*Video:/i.test(l));
  const audioLine = stderr
    .split(/\r?\n/)
    .find((l) => /Stream #\d+:\d+.*Audio:/i.test(l));

  let codec = null;
  let pixelFormat = null;
  let width = 0;
  let height = 0;
  if (videoLine) {
    const c = /Video:\s*([a-z0-9_]+)/i.exec(videoLine);
    codec = c ? c[1].toLowerCase() : null;
    const p = /Video:[^,]+,\s*([a-z0-9_]+)/i.exec(videoLine);
    pixelFormat = p ? p[1].toLowerCase() : null;
    const d = /,\s*(\d{2,5})x(\d{2,5})(?:[\s,]|$)/.exec(videoLine);
    if (d) {
      width = Number(d[1]);
      height = Number(d[2]);
    }
  }

  let audioCodec = null;
  if (audioLine) {
    const a = /Audio:\s*([a-z0-9_]+)/i.exec(audioLine);
    audioCodec = a ? a[1].toLowerCase() : null;
  }

  const isValid =
    Boolean(codec) &&
    width > 0 &&
    height > 0 &&
    !/moov atom not found|Invalid data found/i.test(stderr);

  return {
    sizeBytes: fs.statSync(filePath).size,
    codec,
    pixelFormat,
    audioCodec,
    width,
    height,
    durationSec: Number(durationSec.toFixed(2)),
    hasFastStart: checkMoovInHead(filePath),
    isValid,
  };
}

function generatePoster(ffmpegBin, inputPath, posterPath) {
  try {
    execFileSync(
      ffmpegBin,
      [
        '-y',
        '-ss',
        '0.35',
        '-i',
        inputPath,
        '-vframes',
        '1',
        '-vf',
        "scale='min(720,iw)':-2",
        '-q:v',
        '80',
        posterPath,
      ],
      { stdio: 'ignore' }
    );
    return fs.existsSync(posterPath) && fs.statSync(posterPath).size > 256;
  } catch {
    return false;
  }
}

function main() {
  const ffmpegBin = resolveFfmpegBinary();
  if (!ffmpegBin) {
    console.error('FFmpeg binary not found.');
    process.exit(1);
  }

  fs.mkdirSync(ORIGINAL_DIR, { recursive: true });
  fs.mkdirSync(OPTIMIZED_DIR, { recursive: true });
  fs.mkdirSync(POSTERS_DIR, { recursive: true });

  const uploadEntries = fs.existsSync(UPLOADS_DIR)
    ? fs.readdirSync(UPLOADS_DIR, { withFileTypes: true })
    : [];

  const videoFiles = uploadEntries
    .filter((e) => e.isFile() && VIDEO_EXTS.has(path.extname(e.name).toLowerCase()))
    .map((e) => e.name)
    .sort();

  const urlReplacements = new Map();
  const inventory = [];

  for (const fileName of videoFiles) {
    const uploadPath = path.join(UPLOADS_DIR, fileName);
    const originalBackupPath = path.join(ORIGINAL_DIR, fileName);
    if (!fs.existsSync(originalBackupPath)) {
      fs.copyFileSync(uploadPath, originalBackupPath);
    }

    const beforeMeta = inspectVideo(originalBackupPath, ffmpegBin);
    const stem = path.basename(fileName, path.extname(fileName));
    const posterPath = path.join(POSTERS_DIR, `${stem}.webp`);

    const isCompatible =
      beforeMeta.isValid &&
      beforeMeta.codec === 'h264' &&
      beforeMeta.pixelFormat === 'yuv420p' &&
      beforeMeta.hasFastStart;

    if (isCompatible) {
      generatePoster(ffmpegBin, uploadPath, posterPath);
      inventory.push({
        fileName,
        originalSize: beforeMeta.sizeBytes,
        resolution: `${beforeMeta.width}x${beforeMeta.height}`,
        durationSec: beforeMeta.durationSec,
        originalCodec: `${beforeMeta.codec}${beforeMeta.audioCodec ? '+' + beforeMeta.audioCodec : ''}`,
        fastStartBefore: beforeMeta.hasFastStart,
        optimizedPath: `/uploads/${fileName}`,
        optimizedSize: beforeMeta.sizeBytes,
        optimizedResolution: `${beforeMeta.width}x${beforeMeta.height}`,
        status: 'Skipped (Already H.264 faststart)',
      });
      continue;
    }

    const outName = `${stem}.mp4`;
    const optimizedOutPath = path.join(OPTIMIZED_DIR, outName);
    const tempOutPath = `${optimizedOutPath}.tmp.mp4`;

    const args = [
      '-y',
      '-i',
      originalBackupPath,
      '-c:v',
      'libx264',
      '-profile:v',
      'high',
      '-level',
      '4.1',
      '-preset',
      'medium',
      '-crf',
      '24',
      '-pix_fmt',
      'yuv420p',
      '-vf',
      "scale='if(gte(iw,ih),-2,min(720,iw))':'if(gte(iw,ih),min(720,ih),-2)'",
      '-movflags',
      '+faststart',
      ...(beforeMeta.audioCodec
        ? ['-c:a', 'aac', '-b:a', '96k', '-ac', '2']
        : ['-an']),
      tempOutPath,
    ];

    try {
      execFileSync(ffmpegBin, args, { stdio: 'ignore' });
      execFileSync(
        ffmpegBin,
        ['-v', 'error', '-i', tempOutPath, '-t', '2', '-f', 'null', '-'],
        { stdio: 'ignore' }
      );
      const afterMeta = inspectVideo(tempOutPath, ffmpegBin);
      if (!afterMeta.isValid || afterMeta.codec !== 'h264' || !afterMeta.hasFastStart) {
        throw new Error('Verification failed');
      }

      fs.renameSync(tempOutPath, optimizedOutPath);
      generatePoster(ffmpegBin, optimizedOutPath, posterPath);

      urlReplacements.set(`/uploads/${fileName}`, `/videos/optimized/${outName}`);

      // Remove redundant unplayable HEVC copy from public/uploads/ after backup + verified output exist
      if (fs.existsSync(uploadPath) && fs.existsSync(originalBackupPath)) {
        fs.unlinkSync(uploadPath);
      }

      inventory.push({
        fileName,
        originalSize: beforeMeta.sizeBytes,
        resolution: `${beforeMeta.width}x${beforeMeta.height}`,
        durationSec: beforeMeta.durationSec,
        originalCodec: `${beforeMeta.codec}${beforeMeta.audioCodec ? '+' + beforeMeta.audioCodec : ''}`,
        fastStartBefore: beforeMeta.hasFastStart,
        optimizedPath: `/videos/optimized/${outName}`,
        optimizedSize: afterMeta.sizeBytes,
        optimizedResolution: `${afterMeta.width}x${afterMeta.height}`,
        status: 'Converted to H.264 + AAC + yuv420p + faststart',
      });
    } catch (err) {
      if (fs.existsSync(tempOutPath)) fs.unlinkSync(tempOutPath);
      inventory.push({
        fileName,
        originalSize: beforeMeta.sizeBytes,
        resolution: `${beforeMeta.width}x${beforeMeta.height}`,
        durationSec: beforeMeta.durationSec,
        originalCodec: beforeMeta.codec,
        fastStartBefore: beforeMeta.hasFastStart,
        optimizedPath: `/uploads/${fileName}`,
        optimizedSize: beforeMeta.sizeBytes,
        optimizedResolution: `${beforeMeta.width}x${beforeMeta.height}`,
        status: `Failed: ${err.message}`,
      });
    }
  }

  // Update data/site-content.json URLs + remove non-existent/stub default videos
  if (fs.existsSync(SITE_CONTENT_PATH)) {
    let raw = fs.readFileSync(SITE_CONTENT_PATH, 'utf8');
    let replacedUrls = 0;
    for (const [oldUrl, newUrl] of urlReplacements.entries()) {
      if (raw.includes(oldUrl)) {
        raw = raw.split(oldUrl).join(newUrl);
        replacedUrls += 1;
      }
    }

    const parsed = JSON.parse(raw);
    if (parsed.general?.media?.welcomeVideo === '/videos/birthday-background.mp4') {
      parsed.general.media.welcomeVideo = '';
    }
    if (parsed.gift?.media?.videoUrl === '/gifts/gift-surprise-video.mp4') {
      parsed.gift.media.videoUrl = '';
    }

    fs.writeFileSync(SITE_CONTENT_PATH, JSON.stringify(parsed, null, 2), 'utf8');
    console.log(`Updated ${replacedUrls} video URL(s) in data/site-content.json.`);
  }

  console.log('\n--- VIDEO INVENTORY REPORT ---');
  console.log(JSON.stringify(inventory, null, 2));
}

main();
