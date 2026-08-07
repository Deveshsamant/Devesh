/**
 * Quality tiers and the hardware probe that picks one.
 *
 * Every premium theme reads its scene budget from here rather than hard-coding
 * particle counts or shadow map sizes, so a single tier change reshapes all ten
 * themes at once and low-end devices never get handed an ultra scene.
 */

export const TIERS = ['low', 'medium', 'high', 'ultra'];

/**
 * Per-tier budgets. `particles` is a multiplier applied to each theme's own
 * base count, not an absolute — a nebula and a skill graph want very different
 * absolute numbers but should scale together.
 */
export const TIER_PRESETS = {
  low: {
    label: 'Low',
    dpr: [1, 1],
    particles: 0.25,
    shadows: false,
    shadowMapSize: 0,
    reflections: false,
    bloom: false,
    postprocessing: false,
    antialias: false,
    envMapResolution: 0,
    maxLights: 2,
    geometryDetail: 0.5,
    cursorEffects: false,
    ambientEffects: false,
  },
  medium: {
    label: 'Medium',
    dpr: [1, 1.5],
    particles: 0.55,
    shadows: false,
    shadowMapSize: 512,
    reflections: false,
    bloom: true,
    postprocessing: true,
    antialias: false,
    envMapResolution: 64,
    maxLights: 3,
    geometryDetail: 0.75,
    cursorEffects: true,
    ambientEffects: true,
  },
  high: {
    label: 'High',
    dpr: [1, 2],
    particles: 1,
    shadows: true,
    shadowMapSize: 1024,
    reflections: true,
    bloom: true,
    postprocessing: true,
    antialias: true,
    envMapResolution: 128,
    maxLights: 4,
    geometryDetail: 1,
    cursorEffects: true,
    ambientEffects: true,
  },
  ultra: {
    label: 'Ultra',
    dpr: [1.5, 2.5],
    particles: 1.6,
    shadows: true,
    shadowMapSize: 2048,
    reflections: true,
    bloom: true,
    postprocessing: true,
    antialias: true,
    envMapResolution: 256,
    maxLights: 6,
    geometryDetail: 1.35,
    cursorEffects: true,
    ambientEffects: true,
  },
};

/** User-facing settings and their defaults. `auto` resolves via detectTier(). */
export const DEFAULT_SETTINGS = {
  autoDetect: true,
  tier: 'high',
  animationSpeed: 1,
  particleDensity: 1,
  shadowQuality: 'auto',
  reflectionQuality: 'auto',
  bloom: 'auto',
  cursorEffects: 'auto',
  ambientEffects: 'auto',
  performanceMode: false,
  ultraMode: false,
  reducedMotion: 'auto',
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Probe the device once and map it onto a tier.
 *
 * There is no reliable "how fast is this GPU" API, so this combines the signals
 * that are actually available and cheap: logical cores, device memory, whether
 * the pointer is coarse (phones/tablets), screen area, and the WebGL renderer
 * string when the debug extension is exposed. It is a heuristic — the frame
 * monitor in useAdaptiveQuality corrects it downward if the guess was generous.
 */
export const detectTier = () => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return 'medium';

  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const coarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const pixels = (window.screen?.width || 1280) * (window.screen?.height || 720);

  let score = 0;
  score += clamp((cores - 2) / 6, 0, 1) * 35; // 2 cores -> 0, 8+ cores -> 35
  score += clamp((memory - 2) / 6, 0, 1) * 30; // 2GB -> 0, 8GB+ -> 30
  score += coarsePointer ? 0 : 20; // desktop pointer is a decent proxy for a real GPU
  score += pixels > 4_000_000 ? 5 : 15; // 4K panels cost more than they signal power

  // WebGL renderer string catches the obvious cases the numbers miss: software
  // rasterisers and integrated mobile GPUs claiming 8 cores.
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return 'low';
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)).toLowerCase()
      : '';
    if (/swiftshader|llvmpipe|software|basic render/.test(renderer)) return 'low';
    if (/rtx|radeon rx|arc a|apple m[1-9]/.test(renderer)) score += 20;
    if (/mali|adreno|powervr/.test(renderer)) score -= 15;
    const loseContext = gl.getExtension('WEBGL_lose_context');
    if (loseContext) loseContext.loseContext();
  } catch {
    return 'low';
  }

  if (score >= 85) return 'ultra';
  if (score >= 60) return 'high';
  if (score >= 35) return 'medium';
  return 'low';
};

/** True when the browser cannot give us a WebGL context at all. */
export const supportsWebGL = () => {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
};

/**
 * Fold user settings over a tier preset to produce the object scenes read.
 * Explicit settings win over the tier; 'auto' defers to it.
 */
export const resolveQuality = (settings, detectedTier) => {
  const tier = settings.performanceMode
    ? 'low'
    : settings.ultraMode
    ? 'ultra'
    : settings.autoDetect
    ? detectedTier
    : settings.tier;

  const preset = TIER_PRESETS[tier] || TIER_PRESETS.medium;
  const override = (value, fallback) => (value === 'auto' || value === undefined ? fallback : value);

  const shadowQuality = override(settings.shadowQuality, preset.shadows ? 'on' : 'off');
  const reflectionQuality = override(settings.reflectionQuality, preset.reflections ? 'on' : 'off');

  return {
    ...preset,
    tier,
    shadows: shadowQuality !== 'off',
    shadowMapSize: shadowQuality === 'off' ? 0 : shadowQuality === 'high' ? 2048 : preset.shadowMapSize || 1024,
    reflections: reflectionQuality !== 'off',
    bloom: override(settings.bloom, preset.bloom) !== false && override(settings.bloom, preset.bloom) !== 'off',
    cursorEffects:
      override(settings.cursorEffects, preset.cursorEffects) !== false &&
      override(settings.cursorEffects, preset.cursorEffects) !== 'off',
    ambientEffects:
      override(settings.ambientEffects, preset.ambientEffects) !== false &&
      override(settings.ambientEffects, preset.ambientEffects) !== 'off',
    particles: preset.particles * clamp(settings.particleDensity ?? 1, 0, 2),
    animationSpeed: clamp(settings.animationSpeed ?? 1, 0.25, 2),
  };
};
