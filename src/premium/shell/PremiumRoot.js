import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { PremiumProvider, usePremiumState, useQuality } from '../context/PremiumContext';
import { routes } from '../data/navigation';
import ControlCenter from '../ui/ControlCenter';
import LaunchButton from '../ui/LaunchButton';
import ThemeBoundary from './ThemeBoundary';
import useThemeModule from './useThemeModule';
import '../styles/base.css';
import '../styles/crash.css';

/**
 * Root of the Premium Themes module.
 *
 * Mounted only when premium mode is on — App.js reaches this through a
 * React.lazy import, so none of it (nor three.js, nor framer-motion) is in the
 * main bundle for visitors using the original themes.
 *
 * This component owns everything that is constant across the ten themes:
 * routing, the page-transition wrapper, scroll restoration, the Control Center
 * and the crash boundary. Everything a visitor actually looks at comes from the
 * theme module.
 */

const BootScreen = ({ label = 'Loading theme' }) => (
  <div className="pv-boot" role="status" aria-live="polite">
    <div>
      <p>{label}</p>
      <div className="pv-boot__bar" aria-hidden="true" />
    </div>
  </div>
);

/** Reset scroll on navigation, matching the original app's behaviour. */
const ScrollToTop = () => {
  const { pathname } = useLocation();
  const quality = useQuality();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: quality.reducedMotion ? 'auto' : 'instant' });
  }, [pathname, quality.reducedMotion]);

  return null;
};

/**
 * Announce route changes to assistive tech.
 *
 * Themes animate between pages rather than reloading, so without this a screen
 * reader user gets no signal that the page changed at all.
 */
const RouteAnnouncer = () => {
  const { pathname } = useLocation();
  const [message, setMessage] = useState('');

  useEffect(() => {
    const route = routes.find((r) => r.path === pathname);
    setMessage(`${route ? route.label : 'Page'} — Devesh Samant`);
  }, [pathname]);

  return (
    <div className="pv-visually-hidden" role="status" aria-live="polite" aria-atomic="true">
      {message}
    </div>
  );
};

const DEFAULT_TRANSITION = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
};

/** Wraps each page in the active theme's transition. */
const TransitionedPage = ({ transition, children }) => {
  const quality = useQuality();
  const variants = transition || DEFAULT_TRANSITION;

  // At animationSpeed 0 (or with reduced motion) skip the animation entirely
  // rather than running a zero-duration one — AnimatePresence still has to
  // resolve exits, and a 0s tween can leave elements stuck mid-exit.
  if (quality.reducedMotion || quality.animationSpeed === 0) {
    return <div className="pv-page">{children}</div>;
  }

  const duration = (variants.transition?.duration ?? 0.4) / quality.animationSpeed;

  return (
    <motion.div
      className="pv-page"
      initial={variants.initial}
      animate={variants.animate}
      exit={variants.exit}
      transition={{ ...variants.transition, duration }}
    >
      {children}
    </motion.div>
  );
};

const ThemeRoutes = ({ module }) => {
  const location = useLocation();
  const { pages, NotFound, transition } = module;

  const routeElements = useMemo(
    () =>
      routes.map((route) => {
        const Page = pages[route.id];
        if (!Page) return null;
        return (
          <Route
            key={route.id}
            path={route.path}
            element={
              <TransitionedPage transition={transition}>
                <Page />
              </TransitionedPage>
            }
          />
        );
      }),
    [pages, transition]
  );

  return (
    <AnimatePresence mode="wait" initial={false}>
      {/* Keying on pathname is what makes AnimatePresence treat a navigation as
          an unmount+mount pair instead of a prop update. */}
      <Routes location={location} key={location.pathname}>
        {routeElements}
        <Route
          path="*"
          element={
            <TransitionedPage transition={transition}>
              <NotFound />
            </TransitionedPage>
          }
        />
      </Routes>
    </AnimatePresence>
  );
};

const PremiumExperience = ({ onExitPremium }) => {
  const { themeId, theme } = usePremiumState();
  const quality = useQuality();
  const { module, loading, error } = useThemeModule(themeId);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  const openControls = useCallback(() => setControlsOpen(true), []);
  const closeControls = useCallback(() => setControlsOpen(false), []);

  // Each theme gets its own intro sequence, so replay it on every switch.
  useEffect(() => {
    setIntroDone(false);
  }, [themeId]);

  // Expose the resolved speed and motion mode to CSS so stylesheets can respect
  // the Control Center without every rule needing a JS-supplied inline style.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--pv-speed', String(quality.animationSpeed || 1));
    return () => root.style.removeProperty('--pv-speed');
  }, [quality.animationSpeed]);

  if (error) {
    return (
      <div className="pv-crash" role="alert">
        <div className="pv-crash__inner">
          <p className="pv-crash__eyebrow">Premium theme</p>
          <h1 className="pv-crash__title">Could not load {theme.name}</h1>
          <p className="pv-crash__body">
            The theme&rsquo;s files failed to download. Check your connection, or return to the
            original site — it is already loaded and unaffected.
          </p>
          <div className="pv-crash__actions">
            <button
              type="button"
              className="pv-crash__btn pv-crash__btn--primary"
              onClick={() => window.location.reload()}
            >
              Reload
            </button>
            <button type="button" className="pv-crash__btn" onClick={onExitPremium}>
              Back to Regular Themes
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading || !module) {
    return <BootScreen label={`Loading ${theme.name}`} />;
  }

  const { Shell, Loader, Cursor } = module;
  const showIntro = Boolean(Loader) && !introDone;

  return (
    <ThemeBoundary
      themeId={themeId}
      onExitPremium={onExitPremium}
      onOpenControls={openControls}
    >
      <div
        className="pv-root"
        data-pv-theme={themeId}
        data-pv-tier={quality.tier}
        data-pv-motion={quality.reducedMotion ? 'reduced' : 'full'}
      >
        <a className="pv-skip-link" href="#pv-main">
          Skip to content
        </a>

        {showIntro && <Loader onDone={() => setIntroDone(true)} />}

        {Cursor && quality.cursorEffects && <Cursor />}

        <ScrollToTop />
        <RouteAnnouncer />

        <Shell onOpenControls={openControls} introDone={introDone}>
          <main id="pv-main">
            <ThemeRoutes module={module} />
          </main>
        </Shell>

        <LaunchButton onClick={openControls} hidden={showIntro || controlsOpen} />
      </div>

      <ControlCenter
        open={controlsOpen}
        onClose={closeControls}
        onExitPremium={onExitPremium}
      />
    </ThemeBoundary>
  );
};

const PremiumRoot = ({ onExitPremium }) => (
  <PremiumProvider>
    <BrowserRouter>
      <PremiumExperience onExitPremium={onExitPremium} />
    </BrowserRouter>
  </PremiumProvider>
);

export default PremiumRoot;
