const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const themes = require('../src/themeConfig.json');

const INPUT_IMAGE = path.join(__dirname, '..', 'public', 'images', 'myphoto.jpg');
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'images', 'profile-themes');
const IMAGE_SIZE = 1024;

const categoryDefaults = {
  Originals: {
    brightness: 1,
    saturation: 1,
    gradientOpacity: 0.18,
    effect: 'soft-glow',
    effectOpacity: 0.16,
    effectBlend: 'screen',
    gradientBlend: 'soft-light'
  },
  'Gaming & Tech': {
    brightness: 0.98,
    saturation: 1.18,
    gradientOpacity: 0.24,
    effect: 'neon-grid',
    effectOpacity: 0.28,
    effectBlend: 'screen',
    gradientBlend: 'soft-light'
  },
  Seasonal: {
    brightness: 1.02,
    saturation: 1.08,
    gradientOpacity: 0.2,
    effect: 'bokeh',
    effectOpacity: 0.22,
    effectBlend: 'screen',
    gradientBlend: 'soft-light'
  },
  Nature: {
    brightness: 0.98,
    saturation: 1.08,
    gradientOpacity: 0.2,
    effect: 'bokeh',
    effectOpacity: 0.2,
    effectBlend: 'screen',
    gradientBlend: 'soft-light'
  },
  Space: {
    brightness: 0.95,
    saturation: 1.12,
    gradientOpacity: 0.24,
    effect: 'stars',
    effectOpacity: 0.24,
    effectBlend: 'screen',
    gradientBlend: 'soft-light'
  },
  Weather: {
    brightness: 0.92,
    saturation: 0.96,
    gradientOpacity: 0.24,
    effect: 'rain',
    effectOpacity: 0.3,
    effectBlend: 'screen',
    gradientBlend: 'soft-light'
  }
};

const themeOverrides = {
  original: {
    brightness: 0.94,
    saturation: 1.03,
    gradientOpacity: 0.22,
    effect: 'stars',
    effectOpacity: 0.14
  },
  'original-light': {
    brightness: 1.12,
    saturation: 0.94,
    gradientOpacity: 0.12,
    effect: 'soft-glow',
    effectOpacity: 0.12,
    gradientBlend: 'screen'
  },
  'gaming-coding-space': {
    effect: 'neon-grid',
    effectOpacity: 0.3
  },
  'retro-arcade-tech-neon': {
    effect: 'scanlines',
    effectOpacity: 0.26
  },
  'space-sci-fi-robotics': {
    effect: 'circuit',
    effectOpacity: 0.28
  },
  'cyberpunk-coding-ai': {
    brightness: 0.96,
    saturation: 1.24,
    effect: 'neon-grid',
    effectOpacity: 0.32
  },
  'fantasy-rpg-coding-quest': {
    brightness: 1.02,
    saturation: 1.1,
    effect: 'embers',
    effectOpacity: 0.2
  },
  'esports-coding-tech-arena': {
    brightness: 0.97,
    saturation: 1.22,
    effect: 'pulse-ring',
    effectOpacity: 0.28
  },
  'astronomy-minimal-techie': {
    brightness: 1.04,
    saturation: 1.04,
    gradientOpacity: 0.16,
    effect: 'stars',
    effectOpacity: 0.12
  },
  'puzzle-coding-brainstorm': {
    effect: 'circuit',
    effectOpacity: 0.24
  },
  'winter-wonderland': {
    brightness: 1.08,
    saturation: 0.9,
    effect: 'snow',
    effectOpacity: 0.28,
    gradientBlend: 'screen'
  },
  'autumn-season': {
    brightness: 1.05,
    saturation: 1.12,
    effect: 'leaves',
    effectOpacity: 0.22
  },
  'midnight-ocean': {
    brightness: 0.92,
    saturation: 1.02,
    effect: 'wave',
    effectOpacity: 0.18
  },
  'sunset-desert': {
    brightness: 1.04,
    saturation: 1.08,
    effect: 'sunlight',
    effectOpacity: 0.22
  },
  'forest-coding': {
    brightness: 0.98,
    saturation: 1.1,
    effect: 'forest-glow',
    effectOpacity: 0.18
  },
  'galaxy-nebula': {
    brightness: 0.94,
    saturation: 1.14,
    effect: 'nebula',
    effectOpacity: 0.28
  },
  'arctic-frost': {
    brightness: 1.06,
    saturation: 0.92,
    effect: 'frost',
    effectOpacity: 0.22,
    gradientBlend: 'screen'
  },
  'volcanic-eruption': {
    brightness: 0.96,
    saturation: 1.18,
    effect: 'embers',
    effectOpacity: 0.28
  },
  'deep-sea-exploration': {
    brightness: 0.92,
    saturation: 1.04,
    effect: 'bubbles',
    effectOpacity: 0.22
  },
  'cosmic-storm': {
    brightness: 0.93,
    saturation: 1.08,
    effect: 'storm',
    effectOpacity: 0.28
  },
  'golden-harvest': {
    brightness: 1.06,
    saturation: 1.08,
    effect: 'bokeh',
    effectOpacity: 0.22
  },
  'neon-cyber': {
    saturation: 1.2,
    effect: 'circuit',
    effectOpacity: 0.28
  },
  'midnight-galaxy': {
    brightness: 0.9,
    saturation: 1.12,
    effect: 'stars',
    effectOpacity: 0.24
  },
  'tropical-paradise': {
    brightness: 1.04,
    saturation: 1.12,
    effect: 'sunlight',
    effectOpacity: 0.18
  },
  'autumn-forest': {
    brightness: 1.02,
    saturation: 1.12,
    effect: 'leaves',
    effectOpacity: 0.24
  },
  'arctic-lights': {
    brightness: 1.02,
    saturation: 1.02,
    effect: 'aurora',
    effectOpacity: 0.22
  },
  'rainy-thunderbolt': {
    brightness: 0.9,
    saturation: 0.94,
    effect: 'rain',
    effectOpacity: 0.34
  },
  'summer-on-beach': {
    brightness: 1.1,
    saturation: 1.06,
    effect: 'sunlight',
    effectOpacity: 0.2
  },
  'spring-bloom': {
    brightness: 1.08,
    saturation: 1.04,
    effect: 'petals',
    effectOpacity: 0.22
  },
  'starry-night': {
    brightness: 0.92,
    saturation: 1.08,
    effect: 'stars',
    effectOpacity: 0.26
  }
};

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRandom(seedValue) {
  let seed = seedValue >>> 0;
  return () => {
    seed = Math.imul(seed, 1664525) + 1013904223;
    return (seed >>> 0) / 4294967296;
  };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeHex(hex) {
  const sanitized = hex.replace('#', '');
  if (sanitized.length === 3) {
    return `#${sanitized.split('').map((char) => `${char}${char}`).join('')}`;
  }
  return `#${sanitized}`;
}

function extractThemeColors(preview) {
  const matches = preview.match(/#[0-9a-fA-F]{3,6}/g);
  if (!matches || matches.length < 2) {
    return ['#1a1a2e', '#4cc9f0'];
  }
  return matches.slice(0, 2).map(normalizeHex);
}

function hexToRgb(hex) {
  const normalized = normalizeHex(hex).slice(1);
  const value = parseInt(normalized, 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255
  };
}

function rgbToHex({ r, g, b }) {
  return `#${[r, g, b]
    .map((channel) => clamp(Math.round(channel), 0, 255).toString(16).padStart(2, '0'))
    .join('')}`;
}

function mixColors(colorA, colorB, ratio) {
  const safeRatio = clamp(ratio, 0, 1);
  const rgbA = hexToRgb(colorA);
  const rgbB = hexToRgb(colorB);
  return rgbToHex({
    r: rgbA.r + (rgbB.r - rgbA.r) * safeRatio,
    g: rgbA.g + (rgbB.g - rgbA.g) * safeRatio,
    b: rgbA.b + (rgbB.b - rgbA.b) * safeRatio
  });
}

function rgba(color, alpha) {
  const { r, g, b } = hexToRgb(color);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
}

function lighten(color, ratio) {
  return mixColors(color, '#ffffff', ratio);
}

function darken(color, ratio) {
  return mixColors(color, '#000000', ratio);
}

function getThemeStyle(theme) {
  return {
    ...categoryDefaults[theme.category],
    ...themeOverrides[theme.id]
  };
}

function createToneOverlay(theme, style, width, height, primary, secondary) {
  const highlight = lighten(primary, 0.38);
  const shadow = darken(secondary, 0.42);
  const ambient = mixColors(primary, secondary, 0.5);

  return Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="wash" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${primary}" stop-opacity="${style.gradientOpacity}" />
          <stop offset="55%" stop-color="${ambient}" stop-opacity="${style.gradientOpacity * 0.45}" />
          <stop offset="100%" stop-color="${secondary}" stop-opacity="${style.gradientOpacity}" />
        </linearGradient>
        <radialGradient id="portraitGlow" cx="50%" cy="34%" r="58%">
          <stop offset="0%" stop-color="${rgba(highlight, 0.28)}" />
          <stop offset="38%" stop-color="${rgba(lighten(ambient, 0.2), 0.1)}" />
          <stop offset="100%" stop-color="${rgba(shadow, 0)}" />
        </radialGradient>
        <radialGradient id="vignette" cx="50%" cy="50%" r="68%">
          <stop offset="58%" stop-color="${rgba('#000000', 0)}" />
          <stop offset="100%" stop-color="${rgba(darken(primary, 0.65), 0.34)}" />
        </radialGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#wash)" />
      <rect width="${width}" height="${height}" fill="url(#portraitGlow)" />
      <rect width="${width}" height="${height}" fill="url(#vignette)" />
    </svg>
  `);
}

function createFrameGlow(width, height, primary, secondary) {
  return Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="ring" cx="50%" cy="50%" r="72%">
          <stop offset="70%" stop-color="${rgba(primary, 0)}" />
          <stop offset="92%" stop-color="${rgba(lighten(primary, 0.18), 0.08)}" />
          <stop offset="100%" stop-color="${rgba(lighten(secondary, 0.25), 0.16)}" />
        </radialGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#ring)" />
    </svg>
  `);
}

function createStarsSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const stars = [];
  for (let index = 0; index < 80; index += 1) {
    const x = random() * width;
    const y = random() * height * 0.72;
    const radius = 0.8 + random() * 2.2;
    const opacity = (0.2 + random() * 0.65) * opacityMultiplier;
    stars.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius.toFixed(2)}" fill="${random() > 0.5 ? lighten(primary, 0.55) : lighten(secondary, 0.58)}" opacity="${opacity.toFixed(2)}" />`);
  }

  const constellations = [];
  for (let index = 0; index < 6; index += 1) {
    const startX = 110 + random() * (width - 220);
    const startY = 80 + random() * (height * 0.42);
    const points = Array.from({ length: 3 }, (_, pointIndex) => {
      const x = startX + pointIndex * (28 + random() * 36);
      const y = startY + (random() - 0.5) * 34;
      return { x, y };
    });

    constellations.push(`
      <polyline
        points="${points.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}"
        fill="none"
        stroke="${rgba(lighten(primary, 0.48), 0.3 * opacityMultiplier)}"
        stroke-width="1.4"
        stroke-linecap="round"
      />
    `);

    points.forEach(({ x, y }) => {
      constellations.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.6 + random() * 1.8).toFixed(2)}" fill="${lighten(secondary, 0.62)}" opacity="${(0.45 * opacityMultiplier).toFixed(2)}" />`);
    });
  }

  return `
    <g filter="url(#blurSoft)">
      ${stars.join('')}
    </g>
    <g>
      ${constellations.join('')}
    </g>
  `;
}

function createNeonGridSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const lines = [];
  const horizon = height * 0.68;

  for (let index = 0; index <= 8; index += 1) {
    const offset = (index / 8) * width;
    lines.push(`<line x1="${offset.toFixed(1)}" y1="${height}" x2="${(width * 0.5 + (offset - width * 0.5) * 0.3).toFixed(1)}" y2="${horizon.toFixed(1)}" stroke="${rgba(primary, 0.22 * opacityMultiplier)}" stroke-width="1.6" />`);
  }

  for (let index = 0; index < 7; index += 1) {
    const y = horizon + index * 42;
    lines.push(`<line x1="0" y1="${y.toFixed(1)}" x2="${width}" y2="${y.toFixed(1)}" stroke="${rgba(lighten(secondary, 0.12), 0.16 * opacityMultiplier)}" stroke-width="1.2" />`);
  }

  const nodes = [];
  for (let index = 0; index < 12; index += 1) {
    const x = 90 + random() * (width - 180);
    const y = 100 + random() * (height - 260);
    const radius = 5 + random() * 12;
    nodes.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius.toFixed(2)}" fill="${rgba(lighten(primary, 0.1), 0.12 * opacityMultiplier)}" stroke="${rgba(lighten(secondary, 0.22), 0.38 * opacityMultiplier)}" stroke-width="1.4" />`);
  }

  return `
    <g filter="url(#blurGrid)">
      ${lines.join('')}
      ${nodes.join('')}
    </g>
  `;
}

function createCircuitSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const circuits = [];
  for (let index = 0; index < 10; index += 1) {
    const startX = random() > 0.5 ? width - (40 + random() * 160) : 40 + random() * 160;
    const startY = 110 + random() * (height - 220);
    const midX = startX + (random() > 0.5 ? 90 : -90);
    const midY = startY + (random() > 0.5 ? 80 : -80);
    const endX = midX + (random() > 0.5 ? 60 : -60);
    const endY = midY + (random() > 0.5 ? 30 : -30);
    const color = index % 2 === 0 ? primary : secondary;

    circuits.push(`
      <path
        d="M ${startX.toFixed(1)} ${startY.toFixed(1)} H ${midX.toFixed(1)} V ${midY.toFixed(1)} H ${endX.toFixed(1)}"
        fill="none"
        stroke="${rgba(lighten(color, 0.18), 0.24 * opacityMultiplier)}"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle cx="${endX.toFixed(1)}" cy="${midY.toFixed(1)}" r="4" fill="${rgba(lighten(color, 0.25), 0.54 * opacityMultiplier)}" />
    `);
  }

  return `
    <g filter="url(#blurSoft)">
      ${circuits.join('')}
    </g>
  `;
}

function createSnowSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const flakes = [];
  for (let index = 0; index < 120; index += 1) {
    const x = random() * width;
    const y = random() * height;
    const radius = 1 + random() * 3.8;
    flakes.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius.toFixed(2)}" fill="${rgba(lighten(primary, 0.7), (0.2 + random() * 0.45) * opacityMultiplier)}" />`);
  }

  return `
    <g filter="url(#blurSnow)">
      ${flakes.join('')}
    </g>
  `;
}

function createLeavesSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const leaves = [];
  const palette = [lighten(primary, 0.15), lighten(secondary, 0.08), '#c66a1d', '#f3af4d'];

  for (let index = 0; index < 20; index += 1) {
    const x = 40 + random() * (width - 80);
    const y = 40 + random() * (height - 80);
    const scale = 0.9 + random() * 1.9;
    const rotation = -35 + random() * 70;
    const color = palette[index % palette.length];
    leaves.push(`
      <g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rotation.toFixed(1)}) scale(${scale.toFixed(2)})" opacity="${(0.22 + random() * 0.32) * opacityMultiplier}">
        <path d="M 0 -18 C 16 -14 20 2 0 22 C -20 2 -16 -14 0 -18 Z" fill="${color}" />
        <path d="M 0 -16 L 0 18" stroke="${rgba(darken(color, 0.45), 0.65)}" stroke-width="1.2" />
      </g>
    `);
  }

  return `
    <g filter="url(#blurSoft)">
      ${leaves.join('')}
    </g>
  `;
}

function createRainSvg(width, height, primary, secondary, random, opacityMultiplier = 1, withLightning = true) {
  const streaks = [];
  for (let index = 0; index < 150; index += 1) {
    const x = random() * width;
    const y = random() * height;
    const length = 20 + random() * 38;
    streaks.push(`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - 16).toFixed(1)}" y2="${(y + length).toFixed(1)}" stroke="${rgba(lighten(secondary, 0.55), (0.14 + random() * 0.2) * opacityMultiplier)}" stroke-width="${(0.8 + random() * 1.4).toFixed(2)}" stroke-linecap="round" />`);
  }

  const lightning = withLightning
    ? `<polyline points="${(width * 0.72).toFixed(1)},${(height * 0.16).toFixed(1)} ${(width * 0.66).toFixed(1)},${(height * 0.36).toFixed(1)} ${(width * 0.73).toFixed(1)},${(height * 0.35).toFixed(1)} ${(width * 0.58).toFixed(1)},${(height * 0.64).toFixed(1)} ${(width * 0.67).toFixed(1)},${(height * 0.54).toFixed(1)}" fill="none" stroke="${rgba(lighten(primary, 0.55), 0.55 * opacityMultiplier)}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" />`
    : '';

  return `
    <g filter="url(#blurRain)">
      ${streaks.join('')}
    </g>
    <g filter="url(#blurSoft)">
      ${lightning}
    </g>
  `;
}

function createSunlightSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const rays = [];
  for (let index = 0; index < 16; index += 1) {
    const angle = -25 + index * 6;
    rays.push(`<rect x="${(width * 0.7).toFixed(1)}" y="-140" width="18" height="${(height * 1.2).toFixed(1)}" rx="9" fill="${rgba(lighten(primary, 0.48), 0.12 * opacityMultiplier)}" transform="rotate(${angle.toFixed(1)} ${width * 0.84} ${height * 0.18})" />`);
  }

  const flareCircles = [];
  for (let index = 0; index < 6; index += 1) {
    const radius = 70 + index * 36;
    flareCircles.push(`<circle cx="${(width * 0.84).toFixed(1)}" cy="${(height * 0.18).toFixed(1)}" r="${radius}" fill="${rgba(index % 2 === 0 ? primary : secondary, 0.06 * opacityMultiplier)}" />`);
  }

  return `
    <g filter="url(#blurSun)">
      ${rays.join('')}
      ${flareCircles.join('')}
    </g>
  `;
}

function createPetalsSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const petals = [];
  const palette = [lighten(primary, 0.25), lighten(secondary, 0.18), '#ffb4cf', '#ffc7db'];

  for (let index = 0; index < 32; index += 1) {
    const x = 40 + random() * (width - 80);
    const y = random() * height;
    const rotation = random() * 360;
    const scale = 0.8 + random() * 1.6;
    const color = palette[index % palette.length];
    petals.push(`
      <g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rotation.toFixed(1)}) scale(${scale.toFixed(2)})" opacity="${(0.18 + random() * 0.24) * opacityMultiplier}">
        <ellipse cx="0" cy="-8" rx="8" ry="15" fill="${color}" />
        <ellipse cx="5" cy="0" rx="6" ry="12" fill="${lighten(color, 0.08)}" />
      </g>
    `);
  }

  return `
    <g filter="url(#blurSoft)">
      ${petals.join('')}
    </g>
  `;
}

function createBubblesSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const bubbles = [];
  for (let index = 0; index < 28; index += 1) {
    const radius = 16 + random() * 64;
    const x = 60 + random() * (width - 120);
    const y = 60 + random() * (height - 120);
    const stroke = random() > 0.5 ? primary : secondary;
    bubbles.push(`
      <circle
        cx="${x.toFixed(1)}"
        cy="${y.toFixed(1)}"
        r="${radius.toFixed(1)}"
        fill="${rgba(lighten(stroke, 0.18), 0.04 * opacityMultiplier)}"
        stroke="${rgba(lighten(stroke, 0.32), 0.18 * opacityMultiplier)}"
        stroke-width="2"
      />
    `);
  }

  return `
    <g filter="url(#blurSoft)">
      ${bubbles.join('')}
    </g>
  `;
}

function createEmbersSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const embers = [];
  for (let index = 0; index < 60; index += 1) {
    const x = random() * width;
    const y = random() * height;
    const radius = 2 + random() * 7;
    const color = index % 2 === 0 ? lighten(primary, 0.12) : lighten(secondary, 0.22);
    embers.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius.toFixed(2)}" fill="${rgba(color, (0.12 + random() * 0.24) * opacityMultiplier)}" />`);
  }

  return `
    <g filter="url(#blurSun)">
      ${embers.join('')}
    </g>
  `;
}

function createBokehSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const circles = [];
  for (let index = 0; index < 18; index += 1) {
    const radius = 50 + random() * 140;
    const x = random() * width;
    const y = random() * height;
    const fill = index % 2 === 0 ? primary : secondary;
    circles.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius.toFixed(1)}" fill="${rgba(fill, (0.04 + random() * 0.08) * opacityMultiplier)}" />`);
  }

  return `
    <g filter="url(#blurSun)">
      ${circles.join('')}
    </g>
  `;
}

function createAuroraSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const bands = [];
  for (let index = 0; index < 4; index += 1) {
    const offset = 90 + index * 90;
    const controlY = 100 + index * 70;
    bands.push(`
      <path
        d="M -80 ${offset} C ${width * 0.18} ${controlY - 80}, ${width * 0.42} ${controlY + 80}, ${width * 0.7} ${controlY - 30} S ${width + 80} ${controlY + 40}, ${width + 80} ${offset + 60}"
        fill="none"
        stroke="${rgba(index % 2 === 0 ? lighten(primary, 0.38) : lighten(secondary, 0.4), 0.16 * opacityMultiplier)}"
        stroke-width="${40 - index * 6}"
        stroke-linecap="round"
      />
    `);
  }

  return `
    <g filter="url(#blurSun)">
      ${bands.join('')}
    </g>
  `;
}

function createNebulaSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const clouds = [];
  for (let index = 0; index < 8; index += 1) {
    const radius = 120 + random() * 180;
    const x = 80 + random() * (width - 160);
    const y = 80 + random() * (height - 160);
    const fill = index % 2 === 0 ? primary : secondary;
    clouds.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius.toFixed(1)}" fill="${rgba(fill, (0.05 + random() * 0.08) * opacityMultiplier)}" />`);
  }

  return `
    <g filter="url(#blurSun)">
      ${clouds.join('')}
    </g>
    ${createStarsSvg(width, height, primary, secondary, random, opacityMultiplier * 0.7)}
  `;
}

function createPulseRingSvg(width, height, primary, secondary, opacityMultiplier = 1) {
  return `
    <g filter="url(#blurSoft)">
      <circle cx="${width * 0.5}" cy="${height * 0.38}" r="${width * 0.24}" fill="none" stroke="${rgba(lighten(primary, 0.18), 0.18 * opacityMultiplier)}" stroke-width="16" />
      <circle cx="${width * 0.5}" cy="${height * 0.38}" r="${width * 0.31}" fill="none" stroke="${rgba(lighten(secondary, 0.28), 0.14 * opacityMultiplier)}" stroke-width="10" />
    </g>
  `;
}

function createWaveSvg(width, height, primary, secondary, opacityMultiplier = 1) {
  const waves = [];
  for (let index = 0; index < 5; index += 1) {
    const y = height * 0.7 + index * 42;
    waves.push(`
      <path
        d="M -40 ${y.toFixed(1)} C ${width * 0.2} ${(y - 26).toFixed(1)}, ${width * 0.38} ${(y + 20).toFixed(1)}, ${width * 0.56} ${(y - 12).toFixed(1)} S ${width * 0.86} ${(y + 18).toFixed(1)}, ${width + 40} ${(y - 10).toFixed(1)}"
        fill="none"
        stroke="${rgba(index % 2 === 0 ? lighten(primary, 0.2) : lighten(secondary, 0.24), 0.16 * opacityMultiplier)}"
        stroke-width="${8 - index}"
        stroke-linecap="round"
      />
    `);
  }

  return `
    <g filter="url(#blurSoft)">
      ${waves.join('')}
    </g>
  `;
}

function createScanlinesSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const lines = [];
  for (let index = 0; index < 32; index += 1) {
    const y = (height / 32) * index;
    lines.push(`<rect x="0" y="${y.toFixed(1)}" width="${width}" height="8" fill="${rgba(index % 2 === 0 ? primary : secondary, 0.05 * opacityMultiplier)}" />`);
  }

  const sparkles = [];
  for (let index = 0; index < 14; index += 1) {
    const x = 100 + random() * (width - 200);
    const y = 90 + random() * (height - 180);
    sparkles.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(6 + random() * 12).toFixed(1)}" fill="${rgba(lighten(primary, 0.2), 0.12 * opacityMultiplier)}" />`);
  }

  return `
    <g filter="url(#blurSoft)">
      ${lines.join('')}
      ${sparkles.join('')}
    </g>
  `;
}

function createSoftGlowSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  return createBokehSvg(width, height, lighten(primary, 0.2), lighten(secondary, 0.2), random, opacityMultiplier);
}

function createForestGlowSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const dots = [];
  for (let index = 0; index < 48; index += 1) {
    const x = random() * width;
    const y = random() * height;
    const radius = 4 + random() * 16;
    dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius.toFixed(1)}" fill="${rgba(index % 2 === 0 ? lighten(primary, 0.24) : lighten(secondary, 0.28), (0.05 + random() * 0.08) * opacityMultiplier)}" />`);
  }

  return `
    <g filter="url(#blurSun)">
      ${dots.join('')}
    </g>
  `;
}

function createFrostSvg(width, height, primary, secondary, random, opacityMultiplier = 1) {
  const edges = [];
  for (let index = 0; index < 18; index += 1) {
    const x = random() * width;
    const y = random() > 0.5 ? random() * 120 : height - random() * 120;
    edges.push(`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + random() * 30 - 15).toFixed(1)}" y2="${(y + random() * 40 - 20).toFixed(1)}" stroke="${rgba(lighten(primary, 0.75), 0.28 * opacityMultiplier)}" stroke-width="2" stroke-linecap="round" />`);
  }

  return `
    <g filter="url(#blurSoft)">
      ${edges.join('')}
    </g>
    ${createSnowSvg(width, height, primary, secondary, random, opacityMultiplier * 0.5)}
  `;
}

function buildEffectMarkup(effect, width, height, primary, secondary, random, opacityMultiplier) {
  switch (effect) {
    case 'stars':
      return createStarsSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'neon-grid':
      return createNeonGridSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'circuit':
      return createCircuitSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'snow':
      return createSnowSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'leaves':
      return createLeavesSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'rain':
      return createRainSvg(width, height, primary, secondary, random, opacityMultiplier, true);
    case 'storm':
      return createRainSvg(width, height, primary, secondary, random, opacityMultiplier, true);
    case 'sunlight':
      return createSunlightSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'petals':
      return createPetalsSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'bubbles':
      return createBubblesSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'embers':
      return createEmbersSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'bokeh':
      return createBokehSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'aurora':
      return createAuroraSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'nebula':
      return createNebulaSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'pulse-ring':
      return createPulseRingSvg(width, height, primary, secondary, opacityMultiplier);
    case 'wave':
      return createWaveSvg(width, height, primary, secondary, opacityMultiplier);
    case 'scanlines':
      return createScanlinesSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'soft-glow':
      return createSoftGlowSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'forest-glow':
      return createForestGlowSvg(width, height, primary, secondary, random, opacityMultiplier);
    case 'frost':
      return createFrostSvg(width, height, primary, secondary, random, opacityMultiplier);
    default:
      return '';
  }
}

function createEffectOverlay(theme, style, width, height, primary, secondary) {
  const random = createRandom(hashString(theme.id));
  const effectMarkup = buildEffectMarkup(
    style.effect,
    width,
    height,
    primary,
    secondary,
    random,
    style.effectOpacity
  );

  return Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="blurSoft">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <filter id="blurGrid">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
        <filter id="blurSnow">
          <feGaussianBlur stdDeviation="1.8" />
        </filter>
        <filter id="blurRain">
          <feGaussianBlur stdDeviation="0.35" />
        </filter>
        <filter id="blurSun">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>
      ${effectMarkup}
    </svg>
  `);
}

async function generateThemeVariant(theme) {
  const style = getThemeStyle(theme);
  const [primary, secondary] = extractThemeColors(theme.preview);
  const outputPath = path.join(OUTPUT_DIR, `${theme.id}.webp`);

  const baseImage = sharp(INPUT_IMAGE)
    .resize(IMAGE_SIZE, IMAGE_SIZE, {
      fit: 'cover',
      position: 'centre'
    })
    .modulate({
      brightness: style.brightness,
      saturation: style.saturation
    })
    .sharpen();

  const toneOverlay = createToneOverlay(theme, style, IMAGE_SIZE, IMAGE_SIZE, primary, secondary);
  const effectOverlay = createEffectOverlay(theme, style, IMAGE_SIZE, IMAGE_SIZE, primary, secondary);
  const frameOverlay = createFrameGlow(IMAGE_SIZE, IMAGE_SIZE, primary, secondary);

  await baseImage
    .composite([
      { input: toneOverlay, blend: style.gradientBlend || 'soft-light' },
      { input: effectOverlay, blend: style.effectBlend || 'screen' },
      { input: frameOverlay, blend: 'screen' }
    ])
    .webp({ quality: 90 })
    .toFile(outputPath);

  return outputPath;
}

async function main() {
  if (!fs.existsSync(INPUT_IMAGE)) {
    throw new Error(`Source image not found: ${INPUT_IMAGE}`);
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const outputs = [];
  for (const theme of themes) {
    const outputPath = await generateThemeVariant(theme);
    outputs.push(outputPath);
    process.stdout.write(`Generated ${theme.id}.webp\n`);
  }

  process.stdout.write(`\nCreated ${outputs.length} themed profile variants in ${OUTPUT_DIR}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exitCode = 1;
});
