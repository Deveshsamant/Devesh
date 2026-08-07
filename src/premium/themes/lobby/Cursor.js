import React, { useEffect, useRef } from 'react';
import { useHasFinePointer, usePointer } from '../../engine/usePointer';

/**
 * Four-bracket targeting reticle.
 *
 * Tracks the pointer with no easing at all — a game crosshair that lags feels
 * broken, which is the opposite of the Observatory's deliberately trailing
 * comet. The brackets expand on interactive elements via a CSS class.
 */
const Cursor = () => {
  const hasFinePointer = useHasFinePointer();
  const rootRef = useRef(null);
  const posRef = useRef(null);
  const pointer = usePointer();

  useEffect(() => {
    if (!hasFinePointer) return undefined;
    let raf = 0;
    const tick = () => {
      const p = pointer.current;
      if (posRef.current) {
        posRef.current.style.transform = `translate3d(${p.sx}px, ${p.sy}px, 0)`;
      }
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
    <div ref={rootRef} className="lb-cursor" aria-hidden="true">
      <div ref={posRef} className="lb-cursor__pos">
        <span className="lb-cursor__bracket" />
        <span className="lb-cursor__bracket" />
        <span className="lb-cursor__bracket" />
        <span className="lb-cursor__bracket" />
        <span className="lb-cursor__dot" />
      </div>
    </div>
  );
};

export default Cursor;
