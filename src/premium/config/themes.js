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
 *                     hobbies, contact }, NotFound, Loader, Cursor? }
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
