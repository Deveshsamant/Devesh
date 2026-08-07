import { useEffect, useMemo, useRef } from 'react';

/**
 * One pointer tracker for the whole page, exposed as a ref.
 *
 * Deliberately never calls setState. Mouse movement fires far faster than React
 * can usefully reconcile, and ten themes all driving lights, parallax layers and
 * cursors off pointer position would otherwise mean a full render tree per
 * mousemove. Consumers read `pointer.current` inside their own rAF/useFrame
 * loop, so the cost of a move event is one object mutation.
 *
 * Values:
 *   x, y        normalised to [-1, 1], origin at viewport centre
 *   sx, sy      raw client pixels
 *   vx, vy      per-frame velocity, useful for trails and inertia
 *   down        primary button held
 *   idle        no movement for `idleAfter` ms
 */

const listeners = new Set();

const shared = {
  x: 0,
  y: 0,
  sx: 0,
  sy: 0,
  vx: 0,
  vy: 0,
  down: false,
  idle: true,
  moved: false,
};

let bound = false;
let idleTimer = 0;
let lastX = 0;
let lastY = 0;
let smoothRaf = 0;

const notify = () => listeners.forEach((fn) => fn(shared));

const handleMove = (event) => {
  const w = window.innerWidth || 1;
  const h = window.innerHeight || 1;
  shared.sx = event.clientX;
  shared.sy = event.clientY;
  shared.x = (event.clientX / w) * 2 - 1;
  shared.y = -((event.clientY / h) * 2 - 1);
  shared.vx = event.clientX - lastX;
  shared.vy = event.clientY - lastY;
  lastX = event.clientX;
  lastY = event.clientY;
  shared.moved = true;
  shared.idle = false;
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    shared.idle = true;
  }, 2200);
  notify();
};

const handleTouch = (event) => {
  const touch = event.touches && event.touches[0];
  if (touch) handleMove({ clientX: touch.clientX, clientY: touch.clientY });
};

const handleDown = () => {
  shared.down = true;
  notify();
};

const handleUp = () => {
  shared.down = false;
  notify();
};

// Velocity has to decay on its own; without this a pointer that stops mid-flick
// leaves stale velocity that trails and inertia keep consuming forever.
const decay = () => {
  shared.vx *= 0.86;
  shared.vy *= 0.86;
  if (Math.abs(shared.vx) < 0.01) shared.vx = 0;
  if (Math.abs(shared.vy) < 0.01) shared.vy = 0;
  smoothRaf = requestAnimationFrame(decay);
};

const bind = () => {
  if (bound) return;
  bound = true;
  window.addEventListener('pointermove', handleMove, { passive: true });
  window.addEventListener('touchmove', handleTouch, { passive: true });
  window.addEventListener('pointerdown', handleDown, { passive: true });
  window.addEventListener('pointerup', handleUp, { passive: true });
  window.addEventListener('pointercancel', handleUp, { passive: true });
  smoothRaf = requestAnimationFrame(decay);
};

const unbind = () => {
  if (!bound || listeners.size > 0) return;
  bound = false;
  window.removeEventListener('pointermove', handleMove);
  window.removeEventListener('touchmove', handleTouch);
  window.removeEventListener('pointerdown', handleDown);
  window.removeEventListener('pointerup', handleUp);
  window.removeEventListener('pointercancel', handleUp);
  cancelAnimationFrame(smoothRaf);
  clearTimeout(idleTimer);
};

/**
 * Subscribe to the shared pointer. `onChange` is optional and runs on raw
 * events — keep it cheap, or ignore it and poll the returned ref in a frame loop.
 */
export const usePointer = (onChange) => {
  const ref = useRef(shared);
  const callbackRef = useRef(onChange);
  callbackRef.current = onChange;

  useEffect(() => {
    const listener = (value) => {
      if (callbackRef.current) callbackRef.current(value);
    };
    listeners.add(listener);
    bind();
    return () => {
      listeners.delete(listener);
      unbind();
    };
  }, []);

  return ref;
};

/**
 * A pointer that eases toward the real one.
 *
 * Most premium effects want lag, not the raw signal — a cursor ring, a camera
 * drift, a parallax stack all look mechanical when locked 1:1 to the mouse.
 * `damping` is the fraction of the remaining distance covered per frame.
 */
export const useSmoothPointer = (damping = 0.08) => {
  const target = usePointer();
  const smooth = useRef({ x: 0, y: 0, sx: 0, sy: 0 });

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const t = target.current;
      const s = smooth.current;
      s.x += (t.x - s.x) * damping;
      s.y += (t.y - s.y) * damping;
      s.sx += (t.sx - s.sx) * damping;
      s.sy += (t.sy - s.sy) * damping;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [damping, target]);

  return smooth;
};

/** Snapshot accessor for code that is not a component. */
export const getPointer = () => shared;

/** True on devices where hover does not exist, so themes can skip cursor work. */
export const useHasFinePointer = () =>
  useMemo(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }, []);
