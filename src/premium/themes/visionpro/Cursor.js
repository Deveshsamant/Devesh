import React, { useEffect, useRef } from 'react';
import { useHasFinePointer, usePointer } from '../../engine/usePointer';

/**
 * Gaze cursor.
 *
 * A soft translucent disc that eases toward the pointer. Spatial UI has no
 * arrow — the affordance is a region of attention, so the disc is large, blurry
 * and lags slightly, which is the exact opposite of the Lobby's zero-latency
 * crosshair.
 */
const Cursor = () => {
  const hasFinePointer = useHasFinePointer();
  const rootRef = useRef(null);
  const posRef = useRef(null);
  const pointer = usePointer();

  useEffect(() => {
    if (!hasFinePointer) return undefined;

    let raf = 0;
    let x = 0;
    let y = 0;

    const tick = () => {
      const p = pointer.current;
      x += (p.sx - x) * 0.2;
      y += (p.sy - y) * 0.2;
      if (posRef.current) {
        posRef.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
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
    <div ref={rootRef} className="vp-cursor" aria-hidden="true">
      <div ref={posRef} className="vp-cursor__pos">
        <span className="vp-cursor__gaze" />
      </div>
    </div>
  );
};

export default Cursor;
