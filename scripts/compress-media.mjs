import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import sharp from 'sharp';

sharp.cache(false);

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const SITE_CONTENT_PATH = path.join(ROOT_DIR, 'data', 'site-content.json');

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const VIDEO_EXTS = new Set(['.mp4', '.mov', '.webm', '.m4v']);

const SKIP_DIRS = new Set([path.join(PUBLIC_DIR, 'videos', 'original')]);

function walkFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir) || SKIP_DIRS.has(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function resolveFfmpegBinary() {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH;
  }

  try {
    // Allow resolving optional ffmpeg-static when invoked via pnpm dlx
    const resolved = execFileSync(
      process.execPath,
      ['-e', "const p = require('ffmpeg-static'); if (p) console.log(p);"],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    ).trim();
    if (resolved && fs.existsSync(resolved)) {
      return resolved;
    }
  } catch {
    // Not installed in node_modules
  }

  if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
    const dlxRoot = path.join(process.env.LOCALAPPDATA, 'pnpm-cache', 'dlx');
    if (fs.existsSync(dlxRoot)) {
      for (const hashDir of fs.readdirSync(dlxRoot)) {
        const hashPath = path.join(dlxRoot, hashDir);
        if (!fs.statSync(hashPath).isDirectory()) continue;
        for (const subDir of fs.readdirSync(hashPath)) {
          const candidate = path.join(hashPath, subDir, 'node_modules', 'ffmpeg-static', 'ffmpeg.exe');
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
    if (out && fs.existsSync(out)) {
      return out;
    }
  } catch {
    // ffmpeg not on PATH
  }

  return null;
}

function toPublicUrl(filePath) {
  const rel = path.relative(PUBLIC_DIR, filePath).split(path.sep).join('/');
  return `/${rel}`;
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function compressImage(filePath, urlReplacements) {
  const ext = path.extname(filePath).toLowerCase();
  const inputBuffer = fs.readFileSync(filePath);
  const originalSize = inputBuffer.length;
  if (originalSize === 0) return { saved: 0, skipped: true };

  const relUrl = toPublicUrl(filePath);
  const isUpload = relUrl.startsWith('/uploads/');
  const isLargeBg =
    relUrl.includes('birthday-bg') ||
    relUrl.includes('welcome-bg') ||
    relUrl.includes('puzzle-background');

  const meta = await sharp(inputBuffer).metadata();
  const maxDim = isLargeBg ? 1920 : 1400;

  let pipeline = sharp(inputBuffer).rotate();
  if ((meta.width && meta.width > maxDim) || (meta.height && meta.height > maxDim)) {
    pipeline = pipeline.resize(maxDim, maxDim, {
      fit: 'inside',
      withoutEnlargement: true,
    });
  }

  // Convert non-transparent uploaded photo PNGs to crisp WebP for massive size savings
  if (ext === '.png' && isUpload && !meta.hasAlpha) {
    const webpBuffer = await pipeline.webp({ quality: 82, effort: 5 }).toBuffer();
    if (webpBuffer.length < originalSize) {
      const targetPath = filePath.replace(/\.png$/i, '.webp');
      fs.writeFileSync(targetPath, webpBuffer);
      if (targetPath !== filePath) {
        fs.unlinkSync(filePath);
        urlReplacements.set(relUrl, toPublicUrl(targetPath));
      }
      console.log(
        `[IMG -> WEBP] ${relUrl}: ${formatKb(originalSize)} -> ${formatKb(webpBuffer.length)}`
      );
      return { saved: originalSize - webpBuffer.length, skipped: false };
    }
    return { saved: 0, skipped: true };
  }

  let outputBuffer;
  if (ext === '.jpg' || ext === '.jpeg') {
    outputBuffer = await pipeline
      .jpeg({ quality: 78, mozjpeg: true, progressive: true })
      .toBuffer();
  } else if (ext === '.webp') {
    outputBuffer = await pipeline.webp({ quality: 82, effort: 5 }).toBuffer();
  } else if (ext === '.png') {
    outputBuffer = await pipeline
      .png({ compressionLevel: 9, palette: true, quality: 85, effort: 10 })
      .toBuffer();
  } else {
    return { saved: 0, skipped: true };
  }

  if (outputBuffer.length < originalSize * 0.96) {
    fs.writeFileSync(filePath, outputBuffer);
    console.log(
      `[IMG] ${relUrl}: ${formatKb(originalSize)} -> ${formatKb(outputBuffer.length)}`
    );
    return { saved: originalSize - outputBuffer.length, skipped: false };
  }

  return { saved: 0, skipped: true };
}

function compressVideo(filePath, ffmpegBin) {
  const originalSize = fs.statSync(filePath).size;
  if (originalSize < 1024) {
    return { saved: 0, skipped: true };
  }

  const relUrl = toPublicUrl(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const tempPath = `${filePath}.compressed.tmp${ext}`;

  try {
    const args =
      ext === '.webm'
        ? [
            '-y',
            '-i',
            filePath,
            '-c:v',
            'libvpx-vp9',
            '-crf',
            '33',
            '-b:v',
            '0',
            '-vf',
            "scale='min(720,iw)':-2",
            '-c:a',
            'libopus',
            '-b:a',
            '96k',
            tempPath,
          ]
        : [
            '-y',
            '-i',
            filePath,
            '-c:v',
            'libx264',
            '-profile:v',
            'high',
            '-level',
            '4.1',
            '-crf',
            '24',
            '-preset',
            'medium',
            '-pix_fmt',
            'yuv420p',
            '-vf',
            "scale='if(gte(iw,ih),-2,min(720,iw))':'if(gte(iw,ih),min(720,ih),-2)'",
            '-movflags',
            '+faststart',
            '-c:a',
            'aac',
            '-b:a',
            '96k',
            tempPath,
          ];

    execFileSync(ffmpegBin, args, { stdio: 'ignore' });

    if (fs.existsSync(tempPath)) {
      const compressedSize = fs.statSync(tempPath).size;
      if (compressedSize > 0 && compressedSize < originalSize * 0.96) {
        fs.renameSync(tempPath, filePath);
        console.log(
          `[VID] ${relUrl}: ${formatKb(originalSize)} -> ${formatKb(compressedSize)}`
        );
        return { saved: originalSize - compressedSize, skipped: false };
      }
      fs.unlinkSync(tempPath);
    }
  } catch (err) {
    if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    console.warn(`[VID WARN] Failed compressing ${relUrl}:`, err.message);
  }

  return { saved: 0, skipped: true };
}

function updateSiteContentUrls(replacements) {
  if (replacements.size === 0 || !fs.existsSync(SITE_CONTENT_PATH)) return 0;

  let raw = fs.readFileSync(SITE_CONTENT_PATH, 'utf8');
  let updatedCount = 0;

  for (const [oldUrl, newUrl] of replacements.entries()) {
    if (raw.includes(oldUrl)) {
      raw = raw.split(oldUrl).join(newUrl);
      updatedCount += 1;
    }
  }

  if (updatedCount > 0) {
    fs.writeFileSync(SITE_CONTENT_PATH, raw, 'utf8');
    console.log(`Updated ${updatedCount} media URL(s) in data/site-content.json.`);
  }
  return updatedCount;
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const videosOnly = args.has('--videos-only');
  const imagesOnly = args.has('--images-only');

  const allFiles = walkFiles(PUBLIC_DIR);
  const urlReplacements = new Map();

  let totalImageBefore = 0;
  let totalImageSaved = 0;
  let imagesCompressed = 0;

  if (!videosOnly) {
    for (const filePath of allFiles) {
      const ext = path.extname(filePath).toLowerCase();
      if (!IMAGE_EXTS.has(ext)) continue;

      totalImageBefore += fs.statSync(filePath).size;
      const res = await compressImage(filePath, urlReplacements);
      if (!res.skipped) {
        imagesCompressed += 1;
        totalImageSaved += res.saved;
      }
    }

    updateSiteContentUrls(urlReplacements);
  }

  const ffmpegBin = imagesOnly ? null : resolveFfmpegBinary();
  let totalVideoBefore = 0;
  let totalVideoSaved = 0;
  let videosCompressed = 0;

  if (!imagesOnly) {
    const videoFiles = allFiles.filter((f) =>
      VIDEO_EXTS.has(path.extname(f).toLowerCase())
    );

    for (const filePath of videoFiles) {
      totalVideoBefore += fs.statSync(filePath).size;
      if (ffmpegBin) {
        const res = compressVideo(filePath, ffmpegBin);
        if (!res.skipped) {
          videosCompressed += 1;
          totalVideoSaved += res.saved;
        }
      }
    }
  }

  console.log('\n--- Compression Summary ---');
  if (!videosOnly) {
    console.log(
      `Images optimized: ${imagesCompressed}, saved ${formatKb(totalImageSaved)} (from ${formatKb(totalImageBefore)} -> ${formatKb(totalImageBefore - totalImageSaved)})`
    );
  }
  if (!imagesOnly) {
    if (ffmpegBin) {
      console.log(
        `Videos optimized: ${videosCompressed}, saved ${formatKb(totalVideoSaved)} (from ${formatKb(totalVideoBefore)} -> ${formatKb(totalVideoBefore - totalVideoSaved)})`
      );
    } else {
      console.log('Videos skipped (ffmpeg binary not found).');
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
