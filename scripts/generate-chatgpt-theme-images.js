const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { chromium } = require('playwright');

const CHATGPT_URL = 'https://chatgpt.com/';
const REMOTE_DEBUGGING_URL = 'http://127.0.0.1:9222';
const SOURCE_IMAGE = String.raw`E:\Devesh-main\public\images\myphoto.jpg`;
const OUTPUT_DIR = String.raw`E:\Devesh-main\public\images\profile-themes`;

const THEME_SPECS = {
  original: {
    themeName: 'Cosmic Dark',
    scene:
      'a moody dark-night portrait with subtle cosmic blue lighting, elegant starry ambience, and a premium deep-space aesthetic',
  },
  'original-light': {
    themeName: 'Stellar Light',
    scene:
      'a clean bright daylight profile photo with soft natural lighting, a light elegant background, and a fresh minimal atmosphere using cream and pale blue tones',
  },
  'gaming-coding-space': {
    themeName: 'Neon Nexus',
    scene:
      'a futuristic gaming and coding room with neon blue and violet lights, holographic screens, and subtle outer-space ambience',
  },
  'retro-arcade-tech-neon': {
    themeName: 'Retro Arcade',
    scene:
      'a retro arcade room with glowing magenta and cyan neon lights, softly blurred arcade machines, and nostalgic high-energy atmosphere',
  },
  'space-sci-fi-robotics': {
    themeName: 'Galactic Explorer',
    scene:
      'a sleek sci-fi robotics lab with futuristic panels, deep blue lighting, and space-station windows showing stars outside',
  },
  'cyberpunk-coding-ai': {
    themeName: 'Neon Dystopia',
    scene:
      'a cyberpunk city-night portrait with pink and purple neon signs, holographic code panels, and a polished futuristic mood',
  },
  'fantasy-rpg-coding-quest': {
    themeName: "Dragon's Lair",
    scene:
      'a fantasy quest chamber with warm torchlight, magical glowing runes, rich wooden textures, and a heroic adventurous vibe',
  },
  'esports-coding-tech-arena': {
    themeName: "Champion's Arena",
    scene:
      'an esports arena with LED screens, dynamic magenta and purple stage lighting, and competitive tech energy',
  },
  'astronomy-minimal-techie': {
    themeName: 'Stellar Minimal',
    scene:
      'a clean modern observatory terrace with subtle telescope details, calm blue-hour light, and a minimal tech aesthetic',
  },
  'puzzle-coding-brainstorm': {
    themeName: 'Mind Bender',
    scene:
      'a creative puzzle-themed studio with floating geometric puzzle pieces, cool focused blue lighting, and a smart problem-solving mood',
  },
  'winter-wonderland': {
    themeName: 'Frozen Tundra',
    scene:
      'a snowy winter scene with gentle falling snow, crisp icy air, pale blue light, and a cozy winter atmosphere',
  },
  'autumn-season': {
    themeName: 'Golden Leaves',
    scene:
      'an autumn park with drifting golden leaves, warm orange sunlight, and a cozy seasonal atmosphere',
  },
  'midnight-ocean': {
    themeName: 'Abyssal Depths',
    scene:
      'a moonlit seaside setting with dark ocean tones, misty air, reflective wet surfaces, and deep navy lighting',
  },
  'sunset-desert': {
    themeName: 'Desert Dusk',
    scene:
      'a cinematic desert-at-sunset portrait with warm amber dunes, rich orange light, and a dramatic twilight sky',
  },
  'forest-coding': {
    themeName: 'Emerald Grove',
    scene:
      'a lush forest clearing with rich green tones, subtle tech-inspired glow in the environment, and fresh atmospheric depth',
  },
  'galaxy-nebula': {
    themeName: 'Cosmic Cloud',
    scene:
      'a vivid galaxy nebula portrait with deep purples, stardust, and elegant sci-fi lighting',
  },
  'arctic-frost': {
    themeName: 'Glacial Peak',
    scene:
      'an arctic landscape with icy textures, pale cyan light, crisp frosty air, and a premium cold-weather feel',
  },
  'volcanic-eruption': {
    themeName: 'Molten Core',
    scene:
      'a dramatic volcanic setting with glowing lava reflections, dark rock textures, sparks in the air, and fiery orange highlights',
  },
  'deep-sea-exploration': {
    themeName: 'Oceanic Abyss',
    scene:
      'a deep-sea inspired portrait with bioluminescent blue underwater light, subtle bubbles, and aquatic glow while keeping him clearly visible and not wearing a mask',
  },
  'cosmic-storm': {
    themeName: 'Solar Flare',
    scene:
      'a cosmic lightning storm with stars, nebula clouds, and electric purple highlights around the background',
  },
  'golden-harvest': {
    themeName: 'Harvest Moon',
    scene:
      'a golden harvest field at dusk with wheat, warm sunlight, rich gold tones, and a peaceful seasonal mood',
  },
  'neon-cyber': {
    themeName: 'Digital Pulse',
    scene:
      'a sharp futuristic neon scene dominated by electric green and teal digital light with a sleek cyber aesthetic',
  },
  'midnight-galaxy': {
    themeName: 'Void Wanderer',
    scene:
      'a dark galaxy-night portrait with deep indigo and violet star fields and elegant mysterious lighting',
  },
  'tropical-paradise': {
    themeName: 'Paradise Isle',
    scene:
      'a tropical paradise with palm silhouettes, turquoise water, sunlit island atmosphere, and clean bright colors',
  },
  'autumn-forest': {
    themeName: 'Crimson Woods',
    scene:
      'a forest path filled with deep crimson and orange leaves, richer darker autumn tones, and cinematic woodland depth',
  },
  'arctic-lights': {
    themeName: 'Northern Glow',
    scene:
      'a snowy northern night with aurora borealis glowing in cyan and green across the sky',
  },
  'rainy-thunderbolt': {
    themeName: 'Storm Watch',
    scene:
      'a realistic rainy-night portrait with a black umbrella above his head, gentle rain, storm clouds, and cool blue-purple lighting',
  },
  'summer-on-beach': {
    themeName: 'Sandy Shores',
    scene:
      'a sunny beach portrait with bright blue water, golden sand, warm summer light, and a breezy relaxed feel',
  },
  'spring-bloom': {
    themeName: 'Cherry Blossom',
    scene:
      'a spring garden filled with cherry blossoms, soft pink petals, fresh green accents, and gentle romantic daylight',
  },
  'starry-night': {
    themeName: 'Celestial Canvas',
    scene:
      'a starlit night portrait under a beautiful star-filled sky with deep blues and a subtle dreamy glow',
  },
};

function buildPrompt(themeId) {
  const spec = THEME_SPECS[themeId];
  if (!spec) {
    throw new Error(`No theme spec found for "${themeId}"`);
  }

  return [
    'Use case: identity-preserve',
    `Asset type: portfolio profile image for the ${spec.themeName} theme`,
    `Primary request: Edit the uploaded portrait of the same person into ${spec.scene}. Keep his face clearly recognizable, same hairstyle, same age, and same overall facial features.`,
    'Composition/framing: centered medium portrait, square crop, photorealistic style',
    'Lighting/mood: polished cinematic portrait lighting that matches the requested theme',
    'Constraints: preserve identity strongly, keep him as the only person, no text, no watermark, no extra limbs, no deformed hands, keep the final result premium and realistic',
  ].join('\n');
}

async function fetchImageBuffer(page, url) {
  const result = await page.evaluate(async (targetUrl) => {
    const response = await fetch(targetUrl, { credentials: 'include' });
    if (!response.ok) {
      throw new Error(`Fetch failed with status ${response.status}`);
    }

    const contentType = response.headers.get('content-type');
    const buffer = await response.arrayBuffer();
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const chunkSize = 0x8000;

    for (let index = 0; index < bytes.length; index += chunkSize) {
      binary += String.fromCharCode(...bytes.slice(index, index + chunkSize));
    }

    return {
      contentType,
      byteLength: bytes.length,
      base64: btoa(binary),
    };
  }, url);

  return {
    contentType: result.contentType,
    byteLength: result.byteLength,
    buffer: Buffer.from(result.base64, 'base64'),
  };
}

async function waitForGeneratedImage(page, themeId, timeoutMs = 210000) {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    await page.waitForTimeout(5000);
    const generated = await page
      .locator('img[alt^="Generated image"]')
      .evaluateAll((nodes) =>
        nodes
          .map((node) => ({
            alt: node.getAttribute('alt') || '',
            src: node.getAttribute('src') || '',
          }))
          .filter((item) => item.src),
      );

    if (generated.length > 0) {
      const latest = generated[generated.length - 1];
      console.log(
        `[${themeId}] generated after ${Math.round(
          (Date.now() - start) / 1000,
        )}s: ${latest.alt}`,
      );
      return latest.src;
    }
  }

  throw new Error(`Timed out waiting for generated image for "${themeId}"`);
}

async function prepareComposer(page) {
  await page.goto(CHATGPT_URL, {
    waitUntil: 'domcontentloaded',
    timeout: 120000,
  });
  await page.getByRole('button', { name: 'Create an image' }).click({
    timeout: 20000,
  });

  const composer = page.locator('[role="textbox"][contenteditable="true"]').first();
  await composer.waitFor({ timeout: 20000 });
  await composer.fill('');
  return composer;
}

async function uploadSourceImage(page) {
  const uploadButton = page.getByRole('button', { name: 'Upload a photo' });
  await uploadButton.waitFor({ timeout: 20000 });

  try {
    const chooserPromise = page.waitForEvent('filechooser', { timeout: 5000 });
    await uploadButton.click();
    const chooser = await chooserPromise;
    await chooser.setFiles(SOURCE_IMAGE);
  } catch {
    await page.locator('input[type="file"]').last().setInputFiles(SOURCE_IMAGE);
  }

  await page.getByLabel(/Remove file 1: myphoto\.jpg/i).waitFor({
    timeout: 30000,
  });
}

async function generateThemeImage(page, themeId) {
  const prompt = buildPrompt(themeId);
  console.log(`[${themeId}] starting generation`);
  const composer = await prepareComposer(page);
  await uploadSourceImage(page);
  await composer.fill(prompt);
  await page.getByLabel('Send prompt').click();

  const src = await waitForGeneratedImage(page, themeId);
  const outputPath = path.join(OUTPUT_DIR, `${themeId}.webp`);
  const { buffer, byteLength, contentType } = await fetchImageBuffer(page, src);

  await sharp(buffer)
    .resize(1024, 1024, { fit: 'cover' })
    .webp({ quality: 92 })
    .toFile(outputPath);

  console.log(
    `[${themeId}] saved ${outputPath} (${contentType || 'unknown'}, ${byteLength} bytes)`,
  );
}

async function main() {
  const requestedThemeIds = process.argv.slice(2);

  if (requestedThemeIds.length === 0) {
    throw new Error('Pass one or more theme ids to generate.');
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const browser = await chromium.connectOverCDP(REMOTE_DEBUGGING_URL);
  const context = browser.contexts()[0];
  const page = context.pages().at(-1) || (await context.newPage());

  try {
    for (const themeId of requestedThemeIds) {
      await generateThemeImage(page, themeId);
      await page.waitForTimeout(3000);
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
