/**
 * Build a card image for the LeetSync project.
 *
 * The source asset is a 120x120 extension icon. Every theme renders project
 * media in a 16:10 box with object-fit: cover, so using the icon directly would
 * upscale it ~5x and look badly blurred.
 *
 * Instead the icon is composited at its native resolution (doubled to 240px for
 * HiDPI, which is still only a 2x scale rather than 5x) onto a 1280x800 canvas
 * with a dark gradient backdrop matching the extension's own dark theme. The
 * result reads as intentional product art rather than a stretched favicon.
 *
 * Run: node scripts/make-leetsync-card.js
 */

const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const SOURCE = path.join(ROOT, 'Leetsync.png');
const OUT_DIR = path.join(ROOT, 'public', 'images');

const WIDTH = 1280;
const HEIGHT = 800;
const ICON = 240;

/**
 * Backdrop as an SVG so the gradient and the accent glow are resolution
 * independent — rasterising it at the target size avoids any resampling.
 * Colours are taken from the extension's dark popup theme.
 */
const backdrop = `
<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#14161d"/>
      <stop offset="55%" stop-color="#0d0f14"/>
      <stop offset="100%" stop-color="#08090d"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="46%" r="42%">
      <stop offset="0%" stop-color="#ffa116" stop-opacity="0.30"/>
      <stop offset="60%" stop-color="#ffa116" stop-opacity="0.07"/>
      <stop offset="100%" stop-color="#ffa116" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow)"/>

  <!-- Faint grid, echoing the repo folder structure the extension generates. -->
  <g stroke="#ffffff" stroke-opacity="0.035" stroke-width="1">
    ${Array.from({ length: 16 }, (_, i) => `<line x1="${i * 80}" y1="0" x2="${i * 80}" y2="${HEIGHT}"/>`).join('')}
    ${Array.from({ length: 10 }, (_, i) => `<line x1="0" y1="${i * 80}" x2="${WIDTH}" y2="${i * 80}"/>`).join('')}
  </g>

  <!-- Arrow from a code bracket to a node, i.e. LeetCode -> GitHub. -->
  <g opacity="0.5" fill="none" stroke="#ffa116" stroke-width="3"
     stroke-linecap="round" stroke-linejoin="round">
    <path d="M470 400 L440 370 L410 400 L440 430 Z" stroke-opacity="0.55"/>
    <path d="M496 400 L784 400" stroke-dasharray="14 10" stroke-opacity="0.45"/>
    <circle cx="840" cy="400" r="26" stroke-opacity="0.55"/>
    <path d="M828 400 l9 9 l15 -18" stroke-opacity="0.8"/>
  </g>
</svg>`;

async function main() {
  if (!fs.existsSync(SOURCE)) {
    console.error(`Source not found: ${SOURCE}`);
    process.exit(1);
  }

  const meta = await sharp(SOURCE).metadata();
  console.log(`source: ${meta.width}x${meta.height} ${meta.format}`);

  // Nearest-neighbour would harden the icon's antialiasing; lanczos3 at only 2x
  // keeps the edges clean.
  const icon = await sharp(SOURCE)
    .resize(ICON, ICON, { kernel: 'lanczos3', fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const composed = sharp(Buffer.from(backdrop)).composite([
    { input: icon, top: Math.round(HEIGHT / 2 - ICON / 2), left: Math.round(WIDTH / 2 - ICON / 2) },
  ]);

  // WebP for the themes (all ten reference a single path), plus a PNG fallback
  // in case anything upstream cannot negotiate WebP.
  await composed.clone().webp({ quality: 88, effort: 5 }).toFile(path.join(OUT_DIR, 'leetsync.webp'));
  await composed.clone().png({ compressionLevel: 9, palette: true }).toFile(path.join(OUT_DIR, 'leetsync.png'));

  for (const name of ['leetsync.webp', 'leetsync.png']) {
    const { size } = fs.statSync(path.join(OUT_DIR, name));
    console.log(`wrote public/images/${name} — ${(size / 1024).toFixed(1)} KB`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
