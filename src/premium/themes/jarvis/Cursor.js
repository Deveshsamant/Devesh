import React, { useEffect, useRef } from 'react';
import { useHasFinePointer, usePointer } from '../../engine/usePointer';

/**
 * Targeting cursor with a live coordinate readout.
 *
 * The readout is written straight to textContent inside the rAF loop rather
 * than through React — it changes every single frame, which is exactly the
 * update rate that must never touch the reconciler.
 */
const Cursor = () => {
  const hasFinePointer = useHasFinePointer();
  const rootRef = useRef(null);
  const posRef = useRef(null);
  const readoutRef = useRef(null);
  const pointer = usePointer();

  useEffect(() => {
    if (!hasFinePointer) return undefined;

    let raf = 0;
    let frame = 0;

    const tick = () => {
      const p = pointer.current;
      if (posRef.current) {
        posRef.current.style.transform = `translate3d(${p.sx}px, ${p.sy}px, 0)`;
      }
      // Throttle the text to every 4th frame — a readout flickering at 60Hz is
      // unreadable anyway, and this avoids a layout pass per frame.
      if (readoutRef.current && frame % 4 === 0) {
        readoutRef.current.textContent = `X${String(Math.round(p.sx)).padStart(4, '0')} Y${String(
          Math.round(p.sy)
        ).padStart(4, '0')}`;
      }
      frame += 1;
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hasFinePointer, pointer]);

  useEffect(() => {
    if (!hasFinePointer) return undefined;
    const onOver = (event) => {
      const interactive = event.target.closest?.('a, button, input, textarea, select, [role="button"]');
      rootRef.current?.classList.toggle('is-active', Boolean(interactive));
    };
    document.addEventListener('pointerover', onOver, { passive: true });
    return () => document.removeEventListener('pointerover', onOver);
  }, [hasFinePointer]);

  if (!hasFinePointer) return null;

  return (
    <div ref={rootRef} className="jv-cursor" aria-hidden="true">
      <div ref={posRef} className="jv-cursor__pos">
        <span className="jv-cursor__cross" />
        <span className="jv-cursor__cross" />
        <span className="jv-cursor__ring" />
        <span ref={readoutRef} className="jv-cursor__readout" />
      </div>
    </div>
  );
};

export default Cursor;
