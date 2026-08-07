/**
 * Generate card artwork for projects that have no screenshot.
 *
 * Each card is authored as SVG and rasterised by sharp at the final size, so
 * nothing is ever resampled and the marks stay crisp. 1280x800 matches the
 * 16:10 media box every theme uses.
 *
 * The marks are deliberately geometric with no lettering. librsvg's text
 * rendering depends on whatever fonts fontconfig happens to expose on the build
 * machine, which makes baked-in type unreliable across environments — and the
 * project title is already rendered as real HTML directly beneath the image in
 * all eleven presentations, so text in the artwork would only duplicate it.
 *
 * Run: node scripts/make-project-cards.js
 */

const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

const OUT_DIR = path.join(__dirname, '..', 'public', 'images');
const W = 1280;
const H = 800;
const CX = W / 2;
const CY = H / 2;

/** Shared backdrop: gradient, accent bloom, and a faint technical grid. */
const backdrop = ({ from, mid, to, accent, gridOpacity = 0.03 }) => `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${from}"/>
      <stop offset="55%" stop-color="${mid}"/>
      <stop offset="100%" stop-color="${to}"/>
    </linearGradient>
    <radialGradient id="bloom" cx="50%" cy="46%" r="46%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.26"/>
      <stop offset="55%" stop-color="${accent}" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#bloom)"/>
  <g stroke="#ffffff" stroke-opacity="${gridOpacity}" stroke-width="1">
    ${Array.from({ length: 17 }, (_, i) => `<line x1="${i * 80}" y1="0" x2="${i * 80}" y2="${H}"/>`).join('')}
    ${Array.from({ length: 11 }, (_, i) => `<line x1="0" y1="${i * 80}" x2="${W}" y2="${i * 80}"/>`).join('')}
  </g>`;

/**
 * FrameX — a media player.
 *
 * Film-strip perforations top and bottom, a bracketed viewport in the centre
 * with a play triangle inside it. The brackets rather than a closed rectangle
 * are what make it read as a *frame* being composed rather than a video box.
 */
const frameX = () => {
  const accent = '#a06bff';
  const warm = '#ffb347';

  // Perforations: rounded slots along both long edges, like 35mm stock.
  const perfs = (y) =>
    Array.from({ length: 15 }, (_, i) => {
      const x = 42 + i * 86;
      return `<rect x="${x}" y="${y}" width="40" height="26" rx="7" fill="#ffffff" fill-opacity="0.07"/>`;
    }).join('');

  // Corner brackets around a 420x260 viewport.
  const bw = 210;
  const bh = 130;
  const len = 62;
  const bracket = (sx, sy) => {
    const x = CX + sx * bw;
    const y = CY + sy * bh;
    return `<path d="M ${x - sx * len} ${y} L ${x} ${y} L ${x} ${y - sy * len}"/>`;
  };

  return `
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  ${backdrop({ from: '#161227', mid: '#0e0b18', to: '#08070d', accent })}

  <g>${perfs(28)}${perfs(H - 54)}</g>

  <!-- Scan bar suggesting a timeline scrub. -->
  <rect x="${CX - bw}" y="${CY + bh + 74}" width="${bw * 2}" height="6" rx="3"
        fill="#ffffff" fill-opacity="0.09"/>
  <rect x="${CX - bw}" y="${CY + bh + 74}" width="${bw * 1.18}" height="6" rx="3"
        fill="${accent}" fill-opacity="0.85"/>
  <circle cx="${CX - bw + bw * 1.18}" cy="${CY + bh + 77}" r="11" fill="${warm}"/>

  <!-- Viewport brackets -->
  <g fill="none" stroke="${accent}" stroke-width="7" stroke-linecap="round" stroke-opacity="0.9">
    ${bracket(-1, -1)}${bracket(1, -1)}${bracket(-1, 1)}${bracket(1, 1)}
  </g>

  <!-- Play triangle, optically centred (a triangle's visual centre sits left
       of its bounding-box centre, so it is nudged right). -->
  <path d="M ${CX - 38} ${CY - 56} L ${CX + 62} ${CY} L ${CX - 38} ${CY + 56} Z"
        fill="${warm}" fill-opacity="0.95"/>

  <!-- Soft glow behind the triangle. -->
  <circle cx="${CX + 4}" cy="${CY}" r="104" fill="${warm}" fill-opacity="0.07"/>
</svg>`;
};

/**
 * AI Medical Chatbot — an LLM fine-tuned on medical Q&A.
 *
 * A speech bubble holding a medical cross, over an ECG trace. The bubble says
 * "conversational", the cross says "clinical", the trace says "signal" — the
 * three things the project actually is.
 */
const medical = () => {
  const accent = '#34d399';
  const cool = '#7dd3fc';

  // ECG trace across the full width, flat with one QRS complex near centre.
  const ecg = [
    `M 0 ${CY}`,
    `H ${CX - 300}`,
    `l 34 0 l 16 -26 l 18 52 l 16 -26 l 30 0`,
    `H ${CX - 150}`,
    `l 26 0 l 12 -84 l 16 148 l 14 -64 l 22 0`,
    `H ${CX + 190}`,
    `l 30 0 l 16 -30 l 18 60 l 16 -30 l 34 0`,
    `H ${W}`,
  ].join(' ');

  const bw = 190;
  const bh = 140;

  return `
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  ${backdrop({ from: '#0b1f22', mid: '#081619', to: '#050d0f', accent })}

  <!-- ECG behind everything -->
  <path d="${ecg}" fill="none" stroke="${cool}" stroke-opacity="0.3"
        stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Token dots trailing off, standing in for generated output. -->
  <g fill="${accent}">
    ${[0, 1, 2, 3, 4]
      .map((i) => {
        const x = CX + bw + 58 + i * 46;
        const o = 0.55 - i * 0.1;
        return `<circle cx="${x}" cy="${CY + bh - 18}" r="${9 - i}" fill-opacity="${o.toFixed(2)}"/>`;
      })
      .join('')}
  </g>

  <!-- Speech bubble: rounded body plus a tail at the lower left. -->
  <g>
    <rect x="${CX - bw}" y="${CY - bh}" width="${bw * 2}" height="${bh * 2}" rx="52"
          fill="#0d2a2e" fill-opacity="0.92" stroke="${accent}" stroke-opacity="0.55"
          stroke-width="5"/>
    <path d="M ${CX - bw + 52} ${CY + bh - 6} l -34 62 l 74 -34 Z"
          fill="#0d2a2e" fill-opacity="0.92" stroke="${accent}" stroke-opacity="0.55"
          stroke-width="5" stroke-linejoin="round"/>
  </g>

  <!-- Medical cross, built from two rounded bars. -->
  <g fill="${accent}">
    <rect x="${CX - 26}" y="${CY - 84}" width="52" height="168" rx="18"/>
    <rect x="${CX - 84}" y="${CY - 26}" width="168" height="52" rx="18"/>
  </g>

  <!-- Faint ring, echoing the model's attention over the token stream. -->
  <circle cx="${CX}" cy="${CY}" r="${bh + 62}" fill="none" stroke="${cool}"
          stroke-opacity="0.14" stroke-width="3" stroke-dasharray="18 14"/>
</svg>`;
};

const CARDS = [
  { name: 'framex', svg: frameX() },
  { name: 'medical-chatbot', svg: medical() },
];

async function main() {
  for (const card of CARDS) {
    // density 96 makes librsvg honour the SVG's own width/height 1:1. Leaving it
    // higher rasterises at a multiple of the intended size — the first run came
    // out at 2560x1600, which is four times the pixels for artwork that renders
    // about 400px wide. The explicit resize pins it regardless.
    const pipeline = sharp(Buffer.from(card.svg), { density: 96 }).resize(W, H, {
      fit: 'cover',
    });

    await pipeline
      .clone()
      .webp({ quality: 90, effort: 5 })
      .toFile(path.join(OUT_DIR, `${card.name}.webp`));

    await pipeline
      .clone()
      .png({ compressionLevel: 9 })
      .toFile(path.join(OUT_DIR, `${card.name}.png`));

    for (const ext of ['webp', 'png']) {
      const file = path.join(OUT_DIR, `${card.name}.${ext}`);
      const { size } = fs.statSync(file);
      const meta = await sharp(file).metadata();
      console.log(
        `public/images/${card.name}.${ext} — ${meta.width}x${meta.height}, ${(size / 1024).toFixed(1)} KB`
      );
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
