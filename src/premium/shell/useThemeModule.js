import { useEffect, useState } from 'react';
import { getPremiumTheme } from '../config/themes';

/**
 * Load the active theme's chunk.
 *
 * Modules are cached across switches so going Cyberpunk → Matrix → Cyberpunk
 * costs one network round trip, not two. The cache lives at module scope rather
 * than in state because it should survive PremiumRoot remounting.
 */
const cache = new Map();

const useThemeModule = (themeId) => {
  const [state, setState] = useState(() => ({
    module: cache.get(themeId) || null,
    loading: !cache.has(themeId),
    error: null,
  }));

  useEffect(() => {
    const cached = cache.get(themeId);
    if (cached) {
      setState({ module: cached, loading: false, error: null });
      return undefined;
    }

    let cancelled = false;
    setState({ module: null, loading: true, error: null });

    getPremiumTheme(themeId)
      .load()
      .then((mod) => {
        const resolved = mod.default || mod;
        cache.set(themeId, resolved);
        // A fast switch away must not resurrect the abandoned theme.
        if (!cancelled) setState({ module: resolved, loading: false, error: null });
      })
      .catch((error) => {
        console.error(`[premium] failed to load theme "${themeId}":`, error);
        if (!cancelled) setState({ module: null, loading: false, error });
      });

    return () => {
      cancelled = true;
    };
  }, [themeId]);

  return state;
};

export default useThemeModule;
