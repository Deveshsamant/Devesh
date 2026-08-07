import React, { useEffect, useRef } from 'react';
import { useHasFinePointer, usePointer } from '../../engine/usePointer';

/**
 * Setting-out cursor.
 *
 * Two full-viewport guide lines crossing at the pointer plus a coordinate
 * readout — the way a draughtsman positions anything. It is the only cursor in
 * the set that spans the whole screen, and it snaps to a 4px grid because
 * drawings are dimensioned, not freehand.
 */
const SNAP = 4;

const Cursor = () => {
  const hasFinePointer = useHasFinePointer();
  const rootRef = useRef(null);
  const markRef = useRef(null);
  const guideHRef = useRef(null);
  const guideVRef = useRef(null);
  const readRef = useRef(null);
  const pointer = usePointer();

  useEffect(() => {
    if (!hasFinePointer) return undefined;

    let raf = 0;
    let frame = 0;

    const tick = () => {
      const p = pointer.current;
      const x = Math.round(p.sx / SNAP) * SNAP;
      const y = Math.round(p.sy / SNAP) * SNAP;

      if (markRef.current) {
        markRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      // Guides are separate fixed elements so they can span the viewport
      // independently of the mark's own transform.
      if (guideHRef.current) guideHRef.current.style.transform = `translateY(${y}px)`;
      if (guideVRef.current) guideVRef.current.style.transform = `translateX(${x}px)`;

      if (readRef.current && frame % 4 === 0) {
        readRef.current.textContent = `${String(x).padStart(4, '0')} , ${String(y).padStart(4, '0')}`;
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
    <div ref={rootRef} className="bp-cursor" aria-hidden="true">
      <span ref={guideHRef} className="bp-cursor__guide-h" />
      <span ref={guideVRef} className="bp-cursor__guide-v" />
      <div ref={markRef} className="bp-cursor__pos">
        <span className="bp-cursor__mark" />
        <span ref={readRef} className="bp-cursor__read" />
      </div>
    </div>
  );
};

export default Cursor;
