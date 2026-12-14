// Server-only helpers for media in public/gallery (used by the /gallery page and the home-page ring).
import fs from 'fs';
import path from 'path';

const DIR = path.join(process.cwd(), 'public', 'gallery');
const IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif'];
const VIDEO_EXT = ['.mp4', '.webm'];

// filename keywords -> filter category on /gallery
export function galleryCategory(filename) {
  const f = filename.toLowerCase();
  const has = (...words) => words.some((w) => f.includes(w));
  if (has('intern', 'nic')) return 'internships';
  if (has('icpc', 'award', 'certificate', 'winner', 'winning')) return 'competitions';
  if (has('fast', 'qau', 'pucit', 'metro', 'research')) return 'university';
  if (has('colabs', 'devsinc', 'invozone', 'entracloud', 'pure logics', 'programmer', 'yieldwerx', 'freelancer')) return 'professional';
  if (has('amnesty', 'seminar', 'palestine', 'presentation')) return 'leadership';
  return 'memories';
}

// "Invozone compay.jpg" -> "Invozone Company"
export function formatTitle(filename) {
  return filename
    .replace(/\.[^/.]+$/, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/Presinent/gi, 'President')
    .replace(/compay/gi, 'Company')
    .replace(/peojct/gi, 'Project')
    .replace(/Nationa\b/gi, 'National')
    .replace(/semicondotor/gi, 'Semiconductor');
}

// EXIF orientation (1-8) from an APP1 "Exif" segment starting at `start`
function exifOrientation(buf, start) {
  const t = start + 6; // TIFF header follows "Exif\0\0"
  const le = buf.toString('ascii', t, t + 2) === 'II';
  const u16 = (o) => (le ? buf.readUInt16LE(o) : buf.readUInt16BE(o));
  const ifd = t + (le ? buf.readUInt32LE(t + 4) : buf.readUInt32BE(t + 4));
  for (let k = 0, n = u16(ifd); k < n; k++) {
    const e = ifd + 2 + k * 12;
    if (u16(e) === 0x0112) return u16(e + 8);
  }
  return 1;
}

// width/height as the browser shows it (EXIF rotation applied), from a JPEG or PNG header,
// so photos keep their natural shape without layout jumps
export function imageSize(buf) {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  let orientation = 1;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker === 0xff) { i++; continue; } // fill byte
    if (marker >= 0xd0 && marker <= 0xd9) { i += 2; continue; } // markers without a length
    if (marker === 0xe1 && buf.toString('ascii', i + 4, i + 8) === 'Exif') orientation = exifOrientation(buf, i + 4);
    const isSOF = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isSOF) {
      const h = buf.readUInt16BE(i + 5), w = buf.readUInt16BE(i + 7);
      return orientation >= 5 ? { w: h, h: w } : { w, h }; // 5-8 are quarter turns
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

function readHead(file) {
  const fd = fs.openSync(file, 'r');
  try {
    const buf = Buffer.alloc(256 * 1024); // headers (incl. EXIF) live well inside this
    return buf.subarray(0, fs.readSync(fd, buf, 0, buf.length, 0));
  } finally {
    fs.closeSync(fd);
  }
}

// Every photo (and video) in public/gallery, newest first; photos use public/gallery/thumbs/<file>.jpg
// when it exists (make thumbnails with `npm run gallery:thumbs`).
export function listGallery() {
  if (!fs.existsSync(DIR)) return [];
  const seen = new Set();
  return fs
    .readdirSync(DIR)
    .filter((f) => {
      const ext = path.extname(f).toLowerCase();
      return (IMAGE_EXT.includes(ext) || VIDEO_EXT.includes(ext)) && !seen.has(f.toLowerCase()) && seen.add(f.toLowerCase());
    })
    .map((f) => {
      const full = `/gallery/${encodeURIComponent(f)}`;
      const base = { id: f, full, title: formatTitle(f), category: galleryCategory(f), mtime: fs.statSync(path.join(DIR, f)).mtimeMs };
      const thumb = `${f}.jpg`; // thumbs keep the full name, see scripts/gallery-thumbs.sh
      const hasThumb = fs.existsSync(path.join(DIR, 'thumbs', thumb));
      // videos: the thumb is a poster frame (made with ffmpeg), so the film reel can show them too
      if (VIDEO_EXT.includes(path.extname(f).toLowerCase())) return { ...base, video: true, src: full, poster: hasThumb ? `/gallery/thumbs/${encodeURIComponent(thumb)}` : undefined, w: 16, h: 9 };
      const size = imageSize(readHead(hasThumb ? path.join(DIR, 'thumbs', thumb) : path.join(DIR, f))) || { w: 4, h: 3 };
      return { ...base, src: hasThumb ? `/gallery/thumbs/${encodeURIComponent(thumb)}` : full, w: size.w, h: size.h };
    })
    .sort((a, b) => b.mtime - a.mtime);
}
