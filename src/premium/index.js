/**
 * Premium Themes module entry.
 *
 * App.js reaches this through React.lazy:
 *
 *   const Premium = React.lazy(() => import('./premium'));
 *
 * which is what puts this entire subtree — including three.js, drei,
 * postprocessing, framer-motion and all ten theme chunks — outside the main
 * bundle. Nothing in the original site imports anything below this file.
 */

export { default } from './shell/PremiumRoot';
