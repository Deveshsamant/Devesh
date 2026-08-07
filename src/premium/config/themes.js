/**
 * Premium theme registry.
 *
 * Each entry is metadata plus a `load` thunk. Nothing here statically imports a
 * theme, so the registry itself stays a few hundred bytes and webpack emits one
 * async chunk per theme — switching themes downloads only the new one, and a
 * visitor who never opens the picker downloads none of them.
 *
 * A theme module's default export must satisfy the shape documented in
 * `src/premium/themes/README.md`:
 *
 *   { Shell, pages: { home, about, projects, myapps, certifications,
 *                     contact }, NotFound, Loader, Cursor? }
 */

export const PREMIUM_THEMES = [
  {
    id: 'cyberpunk',
    name: 'Cyberpunk 2099',
    tagline: 'Command Center',
    description:
      'A futuristic operating system. Floating holographic windows, neon wet-street reflections, and a live 3D city you light with your cursor.',
    swatch: ['#ff0080', '#00f0ff', '#0a0014'],
    preview: 'linear-gradient(135deg, #0a0014 0%, #ff0080 55%, #00f0ff 100%)',
    accent: '#00f0ff',
    load: () => import(/* webpackChunkName: "pt-cyberpunk" */ '../themes/cyberpunk'),
  },
  {
    id: 'observatory',
    name: 'Space Observatory',
    tagline: 'Deep Field',
    description:
      'The portfolio adrift in space. Projects are worlds on their own orbits, stars lean away from your cursor, and a nebula burns behind everything.',
    swatch: ['#f0a868', '#6ea8fe', '#03040c'],
    preview: 'linear-gradient(135deg, #03040c 0%, #3b1d6e 45%, #f0a868 100%)',
    accent: '#f0a868',
    load: () => import(/* webpackChunkName: "pt-observatory" */ '../themes/observatory'),
  },
  {
    id: 'lobby',
    name: 'AAA Gaming Lobby',
    tagline: 'Main Menu',
    description:
      'A console main menu. Oversized left-pinned nav, a lit character-select stage, camera framings that change per route, and menu blips on hover.',
    swatch: ['#ff7a1a', '#4d8dff', '#070911'],
    preview: 'linear-gradient(135deg, #070911 0%, #4d8dff 40%, #ff7a1a 100%)',
    accent: '#ff7a1a',
    load: () => import(/* webpackChunkName: "pt-lobby" */ '../themes/lobby'),
  },
  {
    id: 'visionpro',
    name: 'Luxury Spatial Glass',
    tagline: 'Vision Pro',
    description:
      'Ultra-premium glass. Floating refractive panels, a bottom dock, spring motion, and depth as the only axis anything moves on.',
    swatch: ['#7aa8ff', '#ff9ecb', '#0a0a12'],
    preview: 'linear-gradient(135deg, #0a0a12 0%, #7aa8ff 50%, #ff9ecb 100%)',
    accent: '#7aa8ff',
    load: () => import(/* webpackChunkName: "pt-visionpro" */ '../themes/visionpro'),
  },
  {
    id: 'jarvis',
    name: 'J.A.R.V.I.S. Interface',
    tagline: 'Heads-Up Display',
    description:
      'Everything drawn, nothing filled. Hairline strokes, radial gauges, a gyroscope reactor core, radar sweep, and a cursor that reads out live coordinates.',
    swatch: ['#4fd7ff', '#ffb545', '#02060c'],
    preview: 'linear-gradient(135deg, #02060c 0%, #4fd7ff 55%, #ffb545 100%)',
    accent: '#4fd7ff',
    load: () => import(/* webpackChunkName: "pt-jarvis" */ '../themes/jarvis'),
  },
  {
    id: 'realm',
    name: 'Fantasy Realm',
    tagline: 'Quest Log',
    description:
      'A parchment quest log over a painted map. Floating islands, a castle keep, a circling dragon, and projects as treasure chests graded by rarity.',
    swatch: ['#c8a45c', '#7d2b3f', '#141d2b'],
    preview: 'linear-gradient(135deg, #141d2b 0%, #4f7a3a 45%, #c8a45c 100%)',
    accent: '#c8a45c',
    load: () => import(/* webpackChunkName: "pt-realm" */ '../themes/realm'),
  },
  {
    id: 'matrix',
    name: 'Matrix Terminal',
    tagline: 'Shell Session',
    description:
      'The whole site is one terminal. Prompt lines instead of cards, GPU digital rain with a generated glyph atlas, CRT scanlines, and a block caret snapped to character cells.',
    swatch: ['#00ff6a', '#d7ffe4', '#000806'],
    preview: 'linear-gradient(135deg, #000806 0%, #00c853 60%, #d7ffe4 100%)',
    accent: '#00ff6a',
    load: () => import(/* webpackChunkName: "pt-matrix" */ '../themes/matrix'),
  },
  {
    id: 'atlantis',
    name: 'Ocean Atlantis',
    tagline: 'Deep Water',
    description:
      'Submerged. Shader caustics rippling overhead, pulsing jellyfish, schooling fish, and content held in morphing bubbles — the only theme without a straight edge.',
    swatch: ['#5fd0c5', '#ff9ecf', '#01131f'],
    preview: 'linear-gradient(135deg, #01131f 0%, #5fd0c5 55%, #9fe8ff 100%)',
    accent: '#5fd0c5',
    load: () => import(/* webpackChunkName: "pt-atlantis" */ '../themes/atlantis'),
  },
  {
    id: 'blueprint',
    name: 'Architect Blueprint',
    tagline: 'Drawing Set',
    description:
      'A drawing sheet, not a page. Title-blocked frames with sheet numbers, dimensioned skills, setting-out cursor guides, and a wireframe city that builds as you scroll.',
    swatch: ['#9fd4ff', '#ffcf6b', '#061d38'],
    preview: 'linear-gradient(135deg, #061d38 0%, #0a2f5c 45%, #9fd4ff 100%)',
    accent: '#9fd4ff',
    load: () => import(/* webpackChunkName: "pt-blueprint" */ '../themes/blueprint'),
  },
  {
    id: 'neural',
    name: 'AI Neural Universe',
    tagline: 'Inside the Model',
    description:
      'Content as a graph. A GPU node network with signals travelling its edges, a morphing shader core, and skills read as heat-map activations.',
    swatch: ['#7df9ff', '#b98bff', '#06040f'],
    preview: 'linear-gradient(135deg, #06040f 0%, #5b4bff 50%, #7df9ff 100%)',
    accent: '#7df9ff',
    load: () => import(/* webpackChunkName: "pt-neural" */ '../themes/neural'),
  },
];

export const DEFAULT_PREMIUM_THEME = 'cyberpunk';

export const getPremiumTheme = (id) =>
  PREMIUM_THEMES.find((theme) => theme.id === id) ||
  PREMIUM_THEMES.find((theme) => theme.id === DEFAULT_PREMIUM_THEME) ||
  PREMIUM_THEMES[0];

/**
 * Warm a theme chunk without rendering it — used on picker hover so the switch
 * feels instant once clicked.
 */
export const prefetchPremiumTheme = (id) => {
  const theme = PREMIUM_THEMES.find((t) => t.id === id);
  if (theme) theme.load().catch(() => {});
};
