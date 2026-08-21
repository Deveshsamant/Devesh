/**
 * Theme card art.
 *
 * Each theme gets an illustrated scene for its card in the theme picker. They
 * are authored as SVG here and rasterised to WebP rather than sourced as
 * photography, for three reasons: every scene is built from that theme's own
 * palette so it cannot drift from the theme it advertises, the whole set is
 * ~10 kB rather than a megabyte of stock images, and regenerating after a
 * palette change is one command.
 *
 *   node scripts/generate-theme-cards.js
 *
 * Output: public/images/theme-cards/<theme-id>.webp at 800x500 (16:10).
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const W = 800;
const H = 500;
const OUT = path.join(__dirname, '..', 'public', 'images', 'theme-cards');

/* ---------- small helpers ------------------------------------------------ */

/** Deterministic pseudo-random, so re-running produces identical files. */
const rng = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const stars = (seed, count, colour, maxR = 1.6, opacity = 0.9) => {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < count; i += 1) {
    const x = (r() * W).toFixed(1);
    const y = (r() * H * 0.75).toFixed(1);
    const rad = (0.3 + r() * maxR).toFixed(2);
    const o = (0.25 + r() * opacity).toFixed(2);
    out += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${colour}" opacity="${o}"/>`;
  }
  return out;
};

/** A mountain / hill silhouette across the full width. */
const ridge = (baseY, height, colour, seed, opacity = 1) => {
  const r = rng(seed);
  const pts = [];
  const steps = 9;
  for (let i = 0; i <= steps; i += 1) {
    const x = (i / steps) * W;
    const y = baseY - Math.abs(Math.sin(i * 1.7 + seed)) * height * (0.55 + r() * 0.45);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `<polygon points="0,${H} ${pts.join(' ')} ${W},${H}" fill="${colour}" opacity="${opacity}"/>`;
};

/** Scatter of a repeated shape, used for leaves and petals. */
const scatter = (seed, count, shape) => {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < count; i += 1) {
    const x = (r() * W).toFixed(1);
    const y = (r() * H).toFixed(1);
    const s = (0.5 + r() * 1.1).toFixed(2);
    const rot = (r() * 360).toFixed(0);
    const o = (0.35 + r() * 0.55).toFixed(2);
    out += `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" opacity="${o}">${shape}</g>`;
  }
  return out;
};

const wrap = (defs, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
  `<defs>${defs}</defs>${body}</svg>`;

/** Vertical wash so the caption stays readable over any scene. */
const scrim = (colour, from = 0.0, to = 0.72) =>
  `<linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">` +
  `<stop offset="0%" stop-color="${colour}" stop-opacity="${from}"/>` +
  `<stop offset="55%" stop-color="${colour}" stop-opacity="${(to * 0.45).toFixed(2)}"/>` +
  `<stop offset="100%" stop-color="${colour}" stop-opacity="${to}"/>` +
  `</linearGradient>`;

const scrimRect = '<rect width="100%" height="100%" fill="url(#scrim)"/>';

/* ---------- the scenes --------------------------------------------------- */

const scenes = {
  /* --- Modernist: no landscape, just the grid it is built on ------------- */

  'modernist-bone': () =>
    wrap(
      `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
         <stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#e6e4e4"/>
       </linearGradient>${scrim('#201e1d', 0, 0.34)}`,
      `<rect width="100%" height="100%" fill="url(#g)"/>
       <g fill="#d9d6d6">
         <rect x="470" y="120" width="120" height="120"/>
         <rect x="610" y="200" width="80" height="80"/>
         <rect x="530" y="270" width="150" height="150"/>
       </g>
       <g fill="#ec3013">
         <rect x="470" y="120" width="120" height="14"/>
         <rect x="530" y="270" width="14" height="150"/>
       </g>
       <g stroke="#201e1d" stroke-width="2" opacity="0.22">
         <line x1="0" y1="96" x2="800" y2="96"/><line x1="0" y1="404" x2="800" y2="404"/>
         <line x1="440" y1="0" x2="440" y2="500"/>
       </g>
       ${scrimRect}`
    ),

  'modernist-ink': () =>
    wrap(
      `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
         <stop offset="0%" stop-color="#2a2726"/><stop offset="100%" stop-color="#151312"/>
       </linearGradient>${scrim('#000000', 0, 0.42)}`,
      `<rect width="100%" height="100%" fill="url(#g)"/>
       <g fill="#ec3013">
         <polygon points="470,110 690,110 690,150 470,150"/>
         <polygon points="560,180 700,300 620,300 520,200"/>
       </g>
       <g fill="#3a3634">
         <rect x="470" y="230" width="90" height="180"/>
         <rect x="600" y="330" width="120" height="80"/>
       </g>
       ${stars(7, 90, '#ffffff', 1.2, 0.35)}
       <g stroke="#f3f2f2" stroke-width="2" opacity="0.16">
         <line x1="0" y1="96" x2="800" y2="96"/><line x1="0" y1="404" x2="800" y2="404"/>
       </g>
       ${scrimRect}`
    ),

  'modernist-blueprint': () =>
    wrap(
      `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
         <stop offset="0%" stop-color="#f2f1f1"/><stop offset="100%" stop-color="#dedcdc"/>
       </linearGradient>
       <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
         <path d="M32 0H0V32" fill="none" stroke="#ae1800" stroke-width="0.7" opacity="0.3"/>
       </pattern>${scrim('#201e1d', 0, 0.32)}`,
      `<rect width="100%" height="100%" fill="url(#g)"/>
       <rect width="100%" height="100%" fill="url(#grid)"/>
       <g fill="none" stroke="#ae1800" stroke-width="2.4">
         <polygon points="470,300 590,180 710,300"/>
         <line x1="470" y1="300" x2="710" y2="300"/>
         <circle cx="590" cy="240" r="46"/>
       </g>
       <g stroke="#201e1d" stroke-width="2" opacity="0.25">
         <line x1="0" y1="404" x2="800" y2="404"/>
       </g>
       ${scrimRect}`
    ),

  /* --- Originals --------------------------------------------------------- */

  original: () =>
    wrap(
      `<radialGradient id="g" cx="70%" cy="28%" r="90%">
         <stop offset="0%" stop-color="#1e2044"/><stop offset="60%" stop-color="#0e0f22"/>
         <stop offset="100%" stop-color="#06060d"/>
       </radialGradient>
       <radialGradient id="planet" cx="35%" cy="30%" r="70%">
         <stop offset="0%" stop-color="#4a4f8f"/><stop offset="100%" stop-color="#141634"/>
       </radialGradient>
       <radialGradient id="glow" cx="50%" cy="50%" r="50%">
         <stop offset="0%" stop-color="#00d4ff" stop-opacity="0.5"/>
         <stop offset="100%" stop-color="#00d4ff" stop-opacity="0"/>
       </radialGradient>${scrim('#04040a', 0, 0.62)}`,
      `<rect width="100%" height="100%" fill="url(#g)"/>
       ${stars(11, 260, '#dfe6ff', 1.5)}
       <ellipse cx="640" cy="250" rx="300" ry="300" fill="url(#glow)"/>
       <circle cx="655" cy="270" r="145" fill="url(#planet)"/>
       <ellipse cx="655" cy="270" rx="215" ry="42" fill="none" stroke="#7c3aed" stroke-width="5" opacity="0.55" transform="rotate(-18 655 270)"/>
       ${scrimRect}`
    ),

/* --- Seasonal ---------------------------------------------------------- */

  'winter-wonderland': () =>
    wrap(
      `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0%" stop-color="#1b3a5c"/><stop offset="55%" stop-color="#3f6f9e"/>
         <stop offset="100%" stop-color="#8fc3e8"/>
       </linearGradient>${scrim('#0d2136', 0, 0.6)}`,
      `<rect width="100%" height="100%" fill="url(#g)"/>
       ${stars(31, 150, '#ffffff', 1.3, 0.7)}
       ${ridge(430, 250, '#20456c', 3, 0.95)}
       ${ridge(470, 170, '#2f5c86', 9, 0.95)}
       ${ridge(505, 110, '#5c8db5', 15, 0.9)}
       ${scatter(41, 46, '<circle r="2.4" fill="#ffffff"/>')}
       ${scrimRect}`
    ),

  'autumn-season': () =>
    wrap(
      `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0%" stop-color="#4a1608"/><stop offset="50%" stop-color="#8a3210"/>
         <stop offset="100%" stop-color="#c25a1c"/>
       </linearGradient>${scrim('#2a0c04', 0, 0.62)}`,
      `<rect width="100%" height="100%" fill="url(#g)"/>
       <g opacity="0.5">${ridge(500, 210, '#5d1d09', 5)}</g>
       ${scatter(
         53,
         56,
         '<path d="M0,-11 C7,-6 8,4 0,11 C-8,4 -7,-6 0,-11 Z" fill="#ff8c42"/>'
       )}
       ${scatter(
         67,
         34,
         '<path d="M0,-9 C6,-5 7,3 0,9 C-6,3 -7,-5 0,-9 Z" fill="#ffd08a"/>'
       )}
       ${scrimRect}`
    ),

'summer-on-beach': () =>
    wrap(
      `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0%" stop-color="#3d2a6b"/><stop offset="38%" stop-color="#c96a3c"/>
         <stop offset="70%" stop-color="#f2a65a"/><stop offset="100%" stop-color="#8a5a2b"/>
       </linearGradient>
       <radialGradient id="sun" cx="50%" cy="50%" r="50%">
         <stop offset="0%" stop-color="#fff6d5"/><stop offset="70%" stop-color="#ffcf7a" stop-opacity="0.5"/>
         <stop offset="100%" stop-color="#ffcf7a" stop-opacity="0"/>
       </radialGradient>${scrim('#3a1f0c', 0, 0.6)}`,
      `<rect width="100%" height="100%" fill="url(#g)"/>
       <circle cx="470" cy="300" r="170" fill="url(#sun)"/>
       <circle cx="470" cy="300" r="62" fill="#fff1c4" opacity="0.95"/>
       <rect x="0" y="300" width="800" height="200" fill="#9a5f2c" opacity="0.45"/>
       <g fill="#fff0c8" opacity="0.5">
         ${Array.from({ length: 7 }, (_, i) =>
           `<ellipse cx="470" cy="${330 + i * 26}" rx="${70 + i * 46}" ry="4"/>`
         ).join('')}
       </g>
       <g fill="#2b1608">
         <rect x="120" y="250" width="11" height="250" rx="5"/>
         <path d="M126,252 C86,222 56,232 40,252 C70,240 100,244 126,262 Z"/>
         <path d="M126,252 C166,222 196,232 212,252 C182,240 152,244 126,262 Z"/>
         <path d="M126,252 C112,214 118,190 138,176 C130,204 130,226 132,258 Z"/>
       </g>
       ${scrimRect}`
    ),

  'spring-bloom': () =>
    wrap(
      `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0%" stop-color="#8e2a4e"/><stop offset="45%" stop-color="#d4638a"/>
         <stop offset="100%" stop-color="#f2a8c0"/>
       </linearGradient>${scrim('#4d1229', 0, 0.6)}`,
      `<rect width="100%" height="100%" fill="url(#g)"/>
       <g stroke="#5c2036" stroke-width="7" fill="none" opacity="0.75">
         <path d="M-20,60 C120,90 240,40 380,96 C480,136 600,86 820,120"/>
         <path d="M-20,10 C160,54 300,4 460,54"/>
       </g>
       ${scatter(
         83,
         64,
         '<g fill="#ffd8e6"><circle cx="0" cy="-6" r="4.4"/><circle cx="6" cy="-2" r="4.4"/>' +
           '<circle cx="4" cy="5" r="4.4"/><circle cx="-4" cy="5" r="4.4"/><circle cx="-6" cy="-2" r="4.4"/>' +
           '<circle cx="0" cy="0" r="2" fill="#ff9dbb"/></g>'
       )}
       ${scrimRect}`
    ),

  /* --- Weather ----------------------------------------------------------- */

  'rainy-thunderbolt': () => {
    // One generator for the whole downpour. Seeding per drop correlates
    // consecutive values and the rain comes out in visible vertical bands.
    const r = rng(6421);

    const drops = (count, minLen, maxLen, width, minOp, maxOp) =>
      Array.from({ length: count }, () => {
        const x = (r() * 1040 - 120).toFixed(1);
        const y = (r() * 660 - 80).toFixed(1);
        const len = (minLen + r() * (maxLen - minLen)).toFixed(1);
        const o = (minOp + r() * (maxOp - minOp)).toFixed(2);
        return `<rect x="${x}" y="${y}" width="${width}" height="${len}" rx="${width / 2}" fill="url(#streak)" opacity="${o}"/>`;
      }).join('');

    // A real channel is widest where it leaves the cloud and thins to the
    // ground, so it is stroked as segments of decreasing width rather than
    // one even line.
    // Small, irregular deviations. The wide symmetric zigzag of a warning
    // sign is the thing that makes a drawn bolt look drawn.
    const CHANNEL = [
      [470, 26], [456, 74], [468, 108], [446, 156], [458, 190],
      [432, 246], [444, 282], [420, 340], [430, 372], [406, 430], [398, 468],
    ];
    const taper = CHANNEL.slice(0, -1)
      .map((p1, i) => {
        const p2 = CHANNEL[i + 1];
        const w = (4.6 - i * 0.38).toFixed(2);
        return `<path d="M${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]}" stroke-width="${w}"/>`;
      })
      .join('');
    const channelPath = 'M' + CHANNEL.map((p) => p.join(' ')).join(' L');

    return wrap(
      `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0%" stop-color="#070a18"/><stop offset="38%" stop-color="#161d3f"/>
         <stop offset="74%" stop-color="#28305e"/><stop offset="100%" stop-color="#0b0e20"/>
       </linearGradient>
       <radialGradient id="flash" cx="57%" cy="2%" r="98%">
         <stop offset="0%" stop-color="#dbe6ff" stop-opacity="0.5"/>
         <stop offset="26%" stop-color="#8aa6e4" stop-opacity="0.22"/>
         <stop offset="100%" stop-color="#8aa6e4" stop-opacity="0"/>
       </radialGradient>
       <radialGradient id="cloudLit" cx="50%" cy="72%" r="60%">
         <stop offset="0%" stop-color="#7d8dc4" stop-opacity="0.85"/>
         <stop offset="100%" stop-color="#2a3157" stop-opacity="0"/>
       </radialGradient>
       <radialGradient id="cloudDark" cx="50%" cy="45%" r="55%">
         <stop offset="0%" stop-color="#0d1128"/><stop offset="100%" stop-color="#0d1128" stop-opacity="0"/>
       </radialGradient>
       <linearGradient id="streak" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0%" stop-color="#b6cbf0" stop-opacity="0"/>
         <stop offset="70%" stop-color="#cfdefc" stop-opacity="0.6"/>
         <stop offset="100%" stop-color="#eaf2ff" stop-opacity="0.95"/>
       </linearGradient>
       <filter id="soft" x="-60%" y="-60%" width="220%" height="220%">
         <feGaussianBlur stdDeviation="9"/>
       </filter>
       <filter id="cloudBlur" x="-40%" y="-80%" width="180%" height="300%">
         <feGaussianBlur stdDeviation="26"/>
       </filter>${scrim('#050710', 0, 0.58)}`,
      `<rect width="100%" height="100%" fill="url(#g)"/>

       <!-- the cloud base: dark on top, lit from beneath where the strike
            leaves it. Blurred as a group — a bare ellipse has a hard rim and
            reads as a dome hanging in the sky rather than as cloud. -->
       <g filter="url(#cloudBlur)">
         <ellipse cx="452" cy="-6" rx="250" ry="86" fill="url(#cloudLit)"/>
         <ellipse cx="300" cy="-30" rx="230" ry="96" fill="url(#cloudDark)"/>
         <ellipse cx="560" cy="-40" rx="250" ry="100" fill="url(#cloudDark)"/>
         <ellipse cx="150" cy="-46" rx="220" ry="88" fill="url(#cloudDark)"/>
         <ellipse cx="700" cy="-34" rx="210" ry="86" fill="url(#cloudDark)"/>
       </g>

       <rect width="100%" height="100%" fill="url(#flash)"/>

       <!-- glow pass, then the tapered channel and its forks -->
       <g stroke="#cfe0ff" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.5" filter="url(#soft)">
         <path d="${channelPath}" stroke-width="9"/>
       </g>
       <g stroke="#f2f7ff" fill="none" stroke-linecap="round" stroke-linejoin="round">
         ${taper}
         <path d="M468 108 L502 148 L490 158 L510 196" stroke-width="1.7" opacity="0.8"/>
         <path d="M446 156 L414 190 L424 200 L404 232" stroke-width="1.3" opacity="0.6"/>
         <path d="M432 246 L470 296 L458 302 L474 330" stroke-width="1.2" opacity="0.5"/>
         <path d="M420 340 L392 378" stroke-width="1" opacity="0.4"/>
       </g>

       <!-- two depths of rain, leaning with the wind -->
       <g transform="rotate(13 400 250)">
         ${drops(150, 9, 24, 1, 0.08, 0.2)}
         ${drops(46, 46, 96, 1.8, 0.26, 0.5)}
       </g>

       <!-- spray off the ground -->
       <rect x="0" y="424" width="800" height="76" fill="#93aade" opacity="0.13"/>
       ${scrimRect}`
    );
  },

  /* --- Space -------------------------------------------------------------- */

  'starry-night': () =>
    wrap(
      `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
         <stop offset="0%" stop-color="#000024"/><stop offset="55%" stop-color="#12043a"/>
         <stop offset="100%" stop-color="#02020f"/>
       </linearGradient>
       <radialGradient id="neb" cx="50%" cy="50%" r="50%">
         <stop offset="0%" stop-color="#7b4bff" stop-opacity="0.62"/>
         <stop offset="55%" stop-color="#3d1c9e" stop-opacity="0.32"/>
         <stop offset="100%" stop-color="#3d1c9e" stop-opacity="0"/>
       </radialGradient>
       <radialGradient id="neb2" cx="50%" cy="50%" r="50%">
         <stop offset="0%" stop-color="#2f8fff" stop-opacity="0.5"/>
         <stop offset="100%" stop-color="#2f8fff" stop-opacity="0"/>
       </radialGradient>${scrim('#01010a', 0, 0.58)}`,
      `<rect width="100%" height="100%" fill="url(#g)"/>
       <ellipse cx="540" cy="215" rx="330" ry="240" fill="url(#neb)"/>
       <ellipse cx="300" cy="300" rx="260" ry="190" fill="url(#neb2)"/>
       ${stars(97, 420, '#ffffff', 1.7)}
       ${stars(103, 40, '#c9b6ff', 2.4, 0.6)}
       ${scrimRect}`
    ),
};

/* ---------- run ---------------------------------------------------------- */

async function main() {
  fs.mkdirSync(OUT, { recursive: true });

  const ids = Object.keys(scenes);
  for (const id of ids) {
    const svg = scenes[id]();
    // eslint-disable-next-line no-await-in-loop
    await sharp(Buffer.from(svg), { density: 96 })
      .resize(W, H)
      .webp({ quality: 88 })
      .toFile(path.join(OUT, `${id}.webp`));
    process.stdout.write(`  ${id}.webp\n`);
  }

  process.stdout.write(`\n${ids.length} card images written to ${OUT}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.stack}\n`);
  process.exit(1);
});
