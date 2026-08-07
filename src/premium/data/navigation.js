/**
 * Route table shared by every premium theme.
 *
 * The `path` values are exactly the routes the original app already serves, so
 * a deep link keeps working whichever mode the visitor is in. What changes per
 * theme is the *vocabulary*: the RPG theme calls /projects "Treasure Vault",
 * the observatory calls it "Planetary Survey". Themes pick a label set by
 * passing their own `labels` map; `label` here is the neutral fallback.
 */

/**
 * Hobbies is deliberately absent.
 *
 * The premium themes do not carry a hobbies section. The ORIGINAL site still
 * serves /hobbies from its own component and route — nothing here removes it —
 * so a visitor in Regular mode is unaffected. In Premium mode that URL falls
 * through to the theme's 404, which is the honest result of the section not
 * existing in this presentation.
 */
export const routes = [
  { id: 'home', path: '/', label: 'Home', icon: 'fas fa-house', short: 'Home' },
  { id: 'about', path: '/about', label: 'About', icon: 'fas fa-user-astronaut', short: 'About' },
  { id: 'projects', path: '/projects', label: 'Projects', icon: 'fas fa-diagram-project', short: 'Work' },
  { id: 'myapps', path: '/myapps', label: 'My Apps', icon: 'fas fa-download', short: 'Apps' },
  { id: 'certifications', path: '/certifications', label: 'Certifications', icon: 'fas fa-certificate', short: 'Certs' },
  { id: 'contact', path: '/contact', label: 'Contact', icon: 'fas fa-paper-plane', short: 'Talk' },
];

export const routeById = routes.reduce((acc, route) => {
  acc[route.id] = route;
  return acc;
}, {});

/**
 * Resolve a theme's custom nav vocabulary against the canonical route table.
 * Unknown ids are ignored, missing ids fall back to the neutral label, so a
 * theme can rename only the routes it cares about.
 */
export const withLabels = (labels = {}) =>
  routes.map((route) => ({ ...route, label: labels[route.id] || route.label }));
