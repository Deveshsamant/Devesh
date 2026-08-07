import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuality } from '../context/PremiumContext';
import { usePointer } from './usePointer';

/**
 * Shared interaction primitives.
 *
 * All of these write to the DOM through refs and transforms rather than state,
 * because they run at pointer or scroll frequency. Every one is a no-op when
 * quality says cursor effects are off or motion is reduced, so a single setting
 * genuinely quiets the whole page instead of leaving stragglers running.
 */

/**
 * Pull an element toward the cursor when it is nearby.
 * Returns a ref to attach to the element.
 */
export const useMagnetic = ({ strength = 0.35, radius = 120 } = {}) => {
  const ref = useRef(null);
  const quality = useQuality();
  const enabled = quality.cursorEffects && !quality.reducedMotion;

  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return undefined;

    let raf = 0;
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    let active = false;

    const onMove = (event) => {
      const rect = node.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const distance = Math.hypot(dx, dy);

      if (distance < radius + Math.max(rect.width, rect.height) / 2) {
        targetX = dx * strength;
        targetY = dy * strength;
        if (!active) {
          active = true;
          raf = requestAnimationFrame(tick);
        }
      } else {
        targetX = 0;
        targetY = 0;
      }
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.15;
      currentY += (targetY - currentY) * 0.15;
      node.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;

      // Settle and stop scheduling rather than spinning a loop forever.
      if (Math.abs(currentX - targetX) < 0.1 && Math.abs(currentY - targetY) < 0.1 && targetX === 0 && targetY === 0) {
        node.style.transform = '';
        active = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
      node.style.transform = '';
    };
  }, [enabled, strength, radius]);

  return ref;
};

/**
 * 3D tilt on hover, driven by pointer position within the element.
 * `glare` adds a moving highlight via a CSS custom property.
 */
export const useTilt = ({ max = 12, scale = 1.02, glare = true, perspective = 900 } = {}) => {
  const ref = useRef(null);
  const quality = useQuality();
  const enabled = quality.cursorEffects && !quality.reducedMotion;

  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return undefined;

    let raf = 0;
    const state = { rx: 0, ry: 0, trx: 0, try_: 0, s: 1, ts: 1 };

    const tick = () => {
      state.rx += (state.trx - state.rx) * 0.12;
      state.ry += (state.try_ - state.ry) * 0.12;
      state.s += (state.ts - state.s) * 0.12;
      node.style.transform =
        `perspective(${perspective}px) rotateX(${state.rx.toFixed(2)}deg) ` +
        `rotateY(${state.ry.toFixed(2)}deg) scale(${state.s.toFixed(3)})`;
      raf = requestAnimationFrame(tick);
    };

    const onEnter = () => {
      state.ts = scale;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };

    const onMove = (event) => {
      const rect = node.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      state.try_ = (px - 0.5) * 2 * max;
      state.trx = -(py - 0.5) * 2 * max;
      if (glare) {
        node.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
        node.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
        node.style.setProperty('--glare-opacity', '1');
      }
    };

    const onLeave = () => {
      state.trx = 0;
      state.try_ = 0;
      state.ts = 1;
      if (glare) node.style.setProperty('--glare-opacity', '0');
      // Let it ease home, then stop the loop.
      setTimeout(() => {
        cancelAnimationFrame(raf);
        node.style.transform = '';
      }, 400);
    };

    node.addEventListener('pointerenter', onEnter);
    node.addEventListener('pointermove', onMove);
    node.addEventListener('pointerleave', onLeave);
    return () => {
      node.removeEventListener('pointerenter', onEnter);
      node.removeEventListener('pointermove', onMove);
      node.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, [enabled, max, scale, glare, perspective]);

  return ref;
};

/**
 * Reveal on scroll. Returns [ref, visible]; `visible` flips once and stays true
 * so content never disappears on scroll-back.
 */
export const useReveal = ({ threshold = 0.15, rootMargin = '0px 0px -10% 0px' } = {}) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return [ref, visible];
};

/**
 * Count from 0 to `value` once the element is on screen.
 *
 * Under reduced motion the real number is rendered immediately and the reveal
 * observer is bypassed entirely. Gating it on visibility would mean anyone who
 * never scrolls the element into view — or whose browser defers
 * IntersectionObserver, as happens in a background tab — reads "0 Years"
 * instead of the actual figure.
 */
export const useCountUp = (value, { duration = 1400, decimals = 0 } = {}) => {
  const [ref, visible] = useReveal();
  const quality = useQuality();
  const [display, setDisplay] = useState(() => (quality.reducedMotion ? value : 0));

  useEffect(() => {
    if (quality.reducedMotion) {
      setDisplay(value);
      return undefined;
    }
    if (!visible) return undefined;
    let raf = 0;
    const start = performance.now();
    const run = (now) => {
      const t = Math.min(1, (now - start) / duration);
      // easeOutExpo — fast start, long settle, reads as "counting up"
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(Number((value * eased).toFixed(decimals)));
      if (t < 1) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [visible, value, duration, decimals, quality.reducedMotion]);

  return [ref, display];
};

/**
 * Scroll progress for an element, 0 when its top hits the viewport bottom and
 * 1 when its bottom leaves the top. Written to a ref and a CSS variable so
 * parallax can be pure CSS without a re-render per frame.
 */
export const useScrollProgress = (cssVar = '--progress') => {
  const ref = useRef(null);
  const progress = useRef(0);
  const quality = useQuality();

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    let raf = 0;
    let queued = false;

    const measure = () => {
      queued = false;
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const total = rect.height + vh;
      const value = total === 0 ? 0 : Math.min(1, Math.max(0, (vh - rect.top) / total));
      progress.current = value;
      if (cssVar) node.style.setProperty(cssVar, value.toFixed(4));
    };

    // Scroll fires far more often than we can usefully measure; coalesce to
    // one layout read per frame to avoid forced reflow storms.
    const onScroll = () => {
      if (queued) return;
      queued = true;
      raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [cssVar, quality.reducedMotion]);

  return [ref, progress];
};

/**
 * Konami code detector, used as the shared trigger for per-theme easter eggs.
 * Each theme decides what to do when it fires.
 */
const KONAMI = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
  'b', 'a',
];

export const useKonami = (onTrigger) => {
  const indexRef = useRef(0);
  const callbackRef = useRef(onTrigger);
  callbackRef.current = onTrigger;

  useEffect(() => {
    const onKey = (event) => {
      const expected = KONAMI[indexRef.current];
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (key === expected) {
        indexRef.current += 1;
        if (indexRef.current === KONAMI.length) {
          indexRef.current = 0;
          if (callbackRef.current) callbackRef.current();
        }
      } else {
        // Restart, but allow the failed key to be a fresh first key.
        indexRef.current = key === KONAMI[0] ? 1 : 0;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
};

/**
 * Typed-word easter egg trigger. Themes use their own word so each has a
 * distinct secret ("jarvis", "neo", "dive", ...).
 */
export const useSecretWord = (word, onTrigger) => {
  const bufferRef = useRef('');
  const callbackRef = useRef(onTrigger);
  callbackRef.current = onTrigger;

  useEffect(() => {
    const target = word.toLowerCase();
    const onKey = (event) => {
      // Ignore typing inside form fields — the contact form must stay usable.
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || event.target?.isContentEditable) return;
      if (event.key.length !== 1) return;
      bufferRef.current = (bufferRef.current + event.key.toLowerCase()).slice(-target.length);
      if (bufferRef.current === target && callbackRef.current) callbackRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [word]);
};

/**
 * Parallax layers driven by the shared pointer.
 * Returns a ref; depth is in arbitrary units where 1 ≈ 20px of travel.
 */
export const usePointerParallax = (depth = 1) => {
  const ref = useRef(null);
  const quality = useQuality();
  const enabled = quality.ambientEffects && !quality.reducedMotion;
  const pointer = usePointer();

  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return undefined;

    let raf = 0;
    let x = 0;
    let y = 0;

    const tick = () => {
      const p = pointer.current;
      x += (p.x * depth * 20 - x) * 0.06;
      y += (p.y * depth * 20 - y) * 0.06;
      node.style.transform = `translate3d(${x.toFixed(2)}px, ${(-y).toFixed(2)}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      node.style.transform = '';
    };
  }, [enabled, depth, pointer]);

  return ref;
};

/**
 * Tiny synthesised UI sounds via WebAudio.
 *
 * No audio files to download, nothing plays until the visitor has interacted
 * (browsers block it anyway), and it is opt-in per theme. Returns a stable
 * `play` plus the current enabled flag.
 */
export const useUiSound = (enabled = false) => {
  const contextRef = useRef(null);
  const armedRef = useRef(false);

  useEffect(() => {
    if (!enabled) return undefined;
    const arm = () => {
      armedRef.current = true;
    };
    window.addEventListener('pointerdown', arm, { once: true });
    window.addEventListener('keydown', arm, { once: true });
    return () => {
      window.removeEventListener('pointerdown', arm);
      window.removeEventListener('keydown', arm);
      if (contextRef.current) {
        contextRef.current.close().catch(() => {});
        contextRef.current = null;
      }
    };
  }, [enabled]);

  return useCallback(
    (frequency = 440, { duration = 0.08, type = 'sine', gain = 0.04 } = {}) => {
      if (!enabled || !armedRef.current) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!contextRef.current) contextRef.current = new AudioCtx();
        const ctx = contextRef.current;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});

        const osc = ctx.createOscillator();
        const amp = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(frequency, ctx.currentTime);
        amp.gain.setValueAtTime(0, ctx.currentTime);
        amp.gain.linearRampToValueAtTime(gain, ctx.currentTime + 0.008);
        amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
        osc.connect(amp).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {
        /* audio is a nicety; never let it break an interaction */
      }
    },
    [enabled]
  );
};

/** Media-query hook used by themes to restructure rather than just resize. */
export const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const mql = window.matchMedia(query);
    const sync = (event) => setMatches(event.matches);
    setMatches(mql.matches);
    mql.addEventListener('change', sync);
    return () => mql.removeEventListener('change', sync);
  }, [query]);

  return matches;
};

/** Convenience breakpoints matching the premium stylesheet. */
export const useBreakpoints = () => {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1023px)');
  const isUltrawide = useMediaQuery('(min-width: 1920px)');
  return useMemo(
    () => ({ isMobile, isTablet, isUltrawide, isDesktop: !isMobile && !isTablet }),
    [isMobile, isTablet, isUltrawide]
  );
};
