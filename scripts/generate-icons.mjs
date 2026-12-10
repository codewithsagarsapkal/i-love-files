// Generates the PWA icons, Apple touch icon and Open Graph image referenced in app/layout.tsx and app/manifest.ts.
// Run: node scripts/generate-icons.mjs
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const sparklePath =
  'M 16 2 C 16 9.732, 9.732 16, 2 16 C 9.732 16, 16 22.268, 16 30 C 16 22.268, 22.268 16, 30 16 C 22.268 16, 16 9.732, 16 2 Z';

const gradient = `
  <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#FF3B30"/>
    <stop offset="30%" stop-color="#FFCC00"/>
    <stop offset="65%" stop-color="#34C759"/>
    <stop offset="100%" stop-color="#007AFF"/>
  </linearGradient>`;

// Square app icon: white background, sparkle at ~68% size (safe zone for maskable icons).
function squareIcon(size) {
  const scale = (size * 0.68) / 28; // sparkle spans 2..30 in its 32 viewBox
  const offset = size / 2 - 16 * scale;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>${gradient}</defs>
  <rect width="${size}" height="${size}" fill="#ffffff"/>
  <g transform="translate(${offset} ${offset}) scale(${scale})"><path d="${sparklePath}" fill="url(#g)"/></g>
</svg>`);
}

const ogSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>${gradient}
    <radialGradient id="glow" cx="80%" cy="20%" r="70%">
      <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#060911" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#060911"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <g transform="translate(90 120) scale(4.2)"><path d="${sparklePath}" fill="url(#g)"/></g>
  <text x="90" y="335" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="92" font-weight="800" fill="#ffffff">iLoveFiles</text>
  <text x="90" y="410" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="40" font-weight="600" fill="#c4b5fd">Free PDF, Image &amp; Video Tools</text>
  <text x="90" y="480" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="30" fill="#9ca3af">Merge · Compress · Convert · Edit — no sign-up, no watermark</text>
  <text x="90" y="570" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="28" font-weight="600" fill="#ffffff">ilovefiles.in</text>
</svg>`);

const out = new URL('../public/', import.meta.url);
await sharp(squareIcon(192)).png().toFile(fileURLToPath(new URL('icon-192.png', out)));
await sharp(squareIcon(512)).png().toFile(fileURLToPath(new URL('icon-512.png', out)));
await sharp(squareIcon(180)).png().toFile(fileURLToPath(new URL('apple-touch-icon.png', out)));
await sharp(ogSvg).jpeg({ quality: 88, mozjpeg: true }).toFile(fileURLToPath(new URL('og-image.jpg', out)));
console.log('Generated public/icon-192.png, icon-512.png, apple-touch-icon.png, og-image.jpg');
