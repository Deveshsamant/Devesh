import React, { useEffect, useRef } from 'react';
import { useHasFinePointer, usePointer } from '../../engine/usePointer';

/**
 * Block caret.
 *
 * Snapped to a coarse grid rather than tracking pixel-exactly — a terminal
 * cursor lives in character cells, and quantising the motion is what makes it
 * read as one. The label prints the cell coordinates.
 */
const CELL_X = 10;
const CELL_Y = 20;

const Cursor = () => {
  const hasFinePointer = useHasFinePointer();
  const rootRef = useRef(null);
  const posRef = useRef(null);
  const labelRef = useRef(null);
  const pointer = usePointer();

  useEffect(() => {
    if (!hasFinePointer) return undefined;

    let raf = 0;
    let frame = 0;
    let lastCol = -1;
    let lastRow = -1;

    const tick = () => {
      const p = pointer.current;
      const col = Math.round(p.sx / CELL_X);
      const row = Math.round(p.sy / CELL_Y);

      // Only touch the DOM when the caret actually changes cell.
      if (col !== lastCol || row !== lastRow) {
        lastCol = col;
        lastRow = row;
        if (posRef.current) {
          posRef.current.style.transform = `translate3d(${col * CELL_X}px, ${row * CELL_Y}px, 0)`;
        }
        if (labelRef.current && frame % 3 === 0) {
          labelRef.current.textContent = `${String(col).padStart(3, '0')}:${String(row).padStart(3, '0')}`;
        }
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
    <div ref={rootRef} className="mx-cursor" aria-hidden="true">
      <div ref={posRef} className="mx-cursor__pos">
        <span className="mx-cursor__block" />
        <span ref={labelRef} className="mx-cursor__label" />
      </div>
    </div>
  );
};

export default Cursor;
