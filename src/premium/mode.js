import { useCallback, useEffect, useState } from 'react';
import { KEYS, readRaw, writeRaw } from './config/storage';

/**
 * The Regular ⇄ Premium switch.
 *
 * This module is the *only* part of the premium tree that App.js imports
 * statically, so it must stay free of React-Three, framer-motion and CSS
 * imports. It is a few hundred bytes of the main bundle; everything else in
 * src/premium is behind a dynamic import gated on the flag it returns.
 */

export { isPremiumEnabled } from './config/storage';

export const usePremiumMode = () => {
  const [enabled, setEnabled] = useState(() => readRaw(KEYS.mode) === '1');

  // Keep duplicate tabs in agreement. Someone switching to Premium in one tab
  // and back to Regular in another should not end up with two tabs disagreeing
  // about which stylesheet owns the page.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === KEYS.mode) setEnabled(event.newValue === '1');
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // The original stylesheets set `background` and `font-family` on <body> and
  // are always loaded. Flagging the mode on <html> lets the premium root and
  // the original theme rules coexist without either editing the other's files.
  useEffect(() => {
    const root = document.documentElement;
    if (enabled) {
      root.setAttribute('data-premium', '1');
    } else {
      root.removeAttribute('data-premium');
    }
  }, [enabled]);

  const setMode = useCallback((next) => {
    writeRaw(KEYS.mode, next ? '1' : '0');
    setEnabled(next);
  }, []);

  return [enabled, setMode];
};
