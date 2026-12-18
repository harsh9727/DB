function matchesPrefix(buf: Buffer, bytes: readonly number[], offset = 0): boolean {
  if (buf.length < offset + bytes.length) return false;
  for (let i = 0; i < bytes.length; i += 1) {
    if (buf[offset + i] !== bytes[i]) return false;
  }
  return true;
}

function matchesAscii(buf: Buffer, text: string, offset = 0): boolean {
  if (buf.length < offset + text.length) return false;
  return buf.subarray(offset, offset + text.length).toString('ascii') === text;
}

/**
 * Verifies actual magic bytes against the expected upload extension
 * to prevent spoofed Content-Type or disguised payloads (e.g. HTML/SVG).
 */
export function verifyFileMagicBytes(buffer: Buffer, ext: string): boolean {
  const lower = ext.toLowerCase();

  if (lower === '.jpg' || lower === '.jpeg') {
    return matchesPrefix(buffer, [0xff, 0xd8, 0xff]);
  }
  if (lower === '.png') {
    return matchesPrefix(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  }
  if (lower === '.gif') {
    return matchesAscii(buffer, 'GIF87a') || matchesAscii(buffer, 'GIF89a');
  }
  if (lower === '.webp') {
    return matchesAscii(buffer, 'RIFF', 0) && matchesAscii(buffer, 'WEBP', 8);
  }

  if (lower === '.mp4' || lower === '.m4v' || lower === '.m4a') {
    return matchesAscii(buffer, 'ftyp', 4);
  }
  if (lower === '.mov') {
    return (
      matchesAscii(buffer, 'ftyp', 4) ||
      matchesAscii(buffer, 'moov', 4) ||
      matchesAscii(buffer, 'mdat', 4) ||
      matchesAscii(buffer, 'wide', 4) ||
      matchesAscii(buffer, 'free', 4)
    );
  }
  if (lower === '.webm') {
    return matchesPrefix(buffer, [0x1a, 0x45, 0xdf, 0xa3]);
  }

  if (lower === '.mp3') {
    if (matchesAscii(buffer, 'ID3')) return true;
    // MPEG audio frame sync (11 bits set: 0xFF and top 3 bits 0xE0)
    return buffer.length >= 2 && buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0;
  }
  if (lower === '.wav') {
    return matchesAscii(buffer, 'RIFF', 0) && matchesAscii(buffer, 'WAVE', 8);
  }
  if (lower === '.ogg') {
    return matchesAscii(buffer, 'OggS', 0);
  }

  return false;
}
