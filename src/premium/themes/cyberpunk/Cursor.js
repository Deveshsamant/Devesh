import React, { useEffect, useRef } from 'react';
import { useHasFinePointer, usePointer } from '../../engine/usePointer';

/**
 * Targeting reticle cursor.
 *
 * Positioned by writing `transform` on a ref inside a rAF loop — never through
 * state. A cursor that re-rendered React on every mousemove would be the single
 * most expensive thing on the page.
 *
 * The ring eases behind the dot rather than tracking it exactly, which is what
 * makes it feel like an instrument locking on instead of a sprite glued to the
 * pointer.
 */
const Cursor = () => {
  const hasFinePointer = useHasFinePointer();
  const rootRef = useRef(null);
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const pointer = usePointer();

  useEffect(() => {
    if (!hasFinePointer) return undefined;

    let raf = 0;
    let ringX = 0;
    let ringY = 0;

    const tick = () => {
      const p = pointer.current;
      ringX += (p.sx - ringX) * 0.16;
      ringY += (p.sy - ringY) * 0.16;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${p.sx}px, ${p.sy}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hasFinePointer, pointer]);

  // Grow the reticle over anything clickable. Delegated at the document level so
  // it keeps working for elements added later by route changes, rather than
  // needing every interactive element to opt in.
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
    <div ref={rootRef} className="cp-cursor" aria-hidden="true">
      <div ref={ringRef} className="cp-cursor__pos">
        <span className="cp-cursor__ring" />
      </div>
      <div ref={dotRef} className="cp-cursor__pos">
        <span className="cp-cursor__dot" />
      </div>
    </div>
  );
};

export default Cursor;
