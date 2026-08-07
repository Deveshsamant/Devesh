import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DEFAULT_SETTINGS, detectTier, resolveQuality, supportsWebGL } from '../config/quality';
import { DEFAULT_PREMIUM_THEME, getPremiumTheme } from '../config/themes';
import { KEYS, readJSON, readRaw, writeJSON, writeRaw } from '../config/storage';

/**
 * Premium state is split across three contexts on purpose.
 *
 * `quality` changes whenever a slider moves in the Control Center, and every
 * 3D scene subscribes to it. `actions` never changes. `state` changes maybe
 * twice a session. Merging them would repaint every scene each time a checkbox
 * toggled, so they stay separate and each consumer subscribes to the narrowest
 * one it needs.
 */
const PremiumStateContext = createContext(null);
const PremiumActionsContext = createContext(null);
const PremiumQualityContext = createContext(null);

/** Frames below this for a sustained window means the tier guess was too high. */
const DOWNGRADE_FPS = 34;
const DOWNGRADE_WINDOW_MS = 4000;

export const PremiumProvider = ({ children }) => {
  const [themeId, setThemeId] = useState(
    () => readRaw(KEYS.theme) || DEFAULT_PREMIUM_THEME
  );
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...readJSON(KEYS.settings, {}),
  }));

  // Probed once. Detection touches the GPU and reads screen metrics; doing it
  // per render would be wasteful and the answer cannot change mid-session.
  const [detectedTier, setDetectedTier] = useState('medium');
  const [webglAvailable, setWebglAvailable] = useState(true);

  useEffect(() => {
    setDetectedTier(detectTier());
    setWebglAvailable(supportsWebGL());
  }, []);

  // Honour the OS-level reduced-motion preference unless explicitly overridden.
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setSystemReducedMotion(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    writeRaw(KEYS.theme, themeId);
  }, [themeId]);

  useEffect(() => {
    writeJSON(KEYS.settings, settings);
  }, [settings]);

  const updateSetting = useCallback((key, value) => {
    setSettings((prev) => {
      if (prev[key] === value) return prev;
      const next = { ...prev, [key]: value };
      // Performance and Ultra are mutually exclusive; asking for one clears the
      // other rather than leaving both set and resolving by accident of order.
      if (key === 'performanceMode' && value) next.ultraMode = false;
      if (key === 'ultraMode' && value) next.performanceMode = false;
      // Choosing an explicit tier means the visitor has opinions — stop
      // second-guessing them with auto-detection.
      if (key === 'tier') next.autoDetect = false;
      return next;
    });
  }, []);

  const resetSettings = useCallback(() => setSettings({ ...DEFAULT_SETTINGS }), []);

  const reducedMotion =
    settings.reducedMotion === 'auto' ? systemReducedMotion : settings.reducedMotion === true;

  const quality = useMemo(() => {
    const resolved = resolveQuality(settings, detectedTier);
    if (!webglAvailable) {
      // No WebGL: themes still render, but entirely in DOM/CSS. Scenes check
      // this flag and skip mounting a Canvas rather than throwing.
      return { ...resolved, webgl: false, postprocessing: false, bloom: false, reflections: false };
    }
    if (reducedMotion) {
      return {
        ...resolved,
        webgl: true,
        reducedMotion: true,
        animationSpeed: 0,
        particles: resolved.particles * 0.2,
        cursorEffects: false,
        ambientEffects: false,
      };
    }
    return { ...resolved, webgl: true, reducedMotion: false };
  }, [settings, detectedTier, webglAvailable, reducedMotion]);

  // Runtime safety net: if the detected tier turns out to be optimistic on this
  // particular page, step down once rather than letting the visitor sit at 20fps.
  const downgradedRef = useRef(false);
  useEffect(() => {
    if (!settings.autoDetect || downgradedRef.current || reducedMotion) return undefined;
    if (detectedTier === 'low') return undefined;

    let frames = 0;
    let rafId = 0;
    const start = performance.now();

    const tick = () => {
      frames += 1;
      const elapsed = performance.now() - start;
      if (elapsed >= DOWNGRADE_WINDOW_MS) {
        const fps = (frames / elapsed) * 1000;
        if (fps < DOWNGRADE_FPS) {
          downgradedRef.current = true;
          setDetectedTier((tier) =>
            tier === 'ultra' ? 'high' : tier === 'high' ? 'medium' : 'low'
          );
        }
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [settings.autoDetect, detectedTier, reducedMotion, themeId]);

  const state = useMemo(
    () => ({ themeId, theme: getPremiumTheme(themeId), settings, detectedTier, webglAvailable }),
    [themeId, settings, detectedTier, webglAvailable]
  );

  const actions = useMemo(
    () => ({ setThemeId, updateSetting, resetSettings }),
    [updateSetting, resetSettings]
  );

  return (
    <PremiumStateContext.Provider value={state}>
      <PremiumActionsContext.Provider value={actions}>
        <PremiumQualityContext.Provider value={quality}>{children}</PremiumQualityContext.Provider>
      </PremiumActionsContext.Provider>
    </PremiumStateContext.Provider>
  );
};

const useRequiredContext = (context, name) => {
  const value = useContext(context);
  if (value === null) {
    throw new Error(`${name} must be used inside <PremiumProvider>`);
  }
  return value;
};

export const usePremiumState = () => useRequiredContext(PremiumStateContext, 'usePremiumState');
export const usePremiumActions = () => useRequiredContext(PremiumActionsContext, 'usePremiumActions');
export const useQuality = () => useRequiredContext(PremiumQualityContext, 'useQuality');
