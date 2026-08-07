import React, { useEffect, useRef } from 'react';
import { useHasFinePointer, usePointer } from '../../engine/usePointer';
import { useQuality } from '../../context/PremiumContext';

const TRAIL = 8;

/**
 * Comet cursor: a bright core, a lagging halo, and a tail of points that each
 * chase the one in front of them.
 *
 * The tail is a fixed pool of nodes updated by index — never a React list that
 * grows and shrinks — so the DOM is created once and only transforms change.
 */
const Cursor = () => {
  const hasFinePointer = useHasFinePointer();
  const quality = useQuality();
  const rootRef = useRef(null);
  const starRef = useRef(null);
  const haloRef = useRef(null);
  const trailRefs = useRef([]);
  const pointer = usePointer();

  useEffect(() => {
    if (!hasFinePointer) return undefined;

    let raf = 0;
    let haloX = 0;
    let haloY = 0;
    const trail = Array.from({ length: TRAIL }, () => ({ x: 0, y: 0 }));

    const tick = () => {
      const p = pointer.current;

      if (starRef.current) {
        starRef.current.style.transform = `translate3d(${p.sx}px, ${p.sy}px, 0)`;
      }

      haloX += (p.sx - haloX) * 0.13;
      haloY += (p.sy - haloY) * 0.13;
      if (haloRef.current) {
        haloRef.current.style.transform = `translate3d(${haloX.toFixed(2)}px, ${haloY.toFixed(2)}px, 0)`;
      }

      // Each node eases toward its predecessor, which is what produces the
      // curve of a tail rather than a straight line of evenly spaced dots.
      let prevX = p.sx;
      let prevY = p.sy;
      for (let i = 0; i < TRAIL; i += 1) {
        const node = trail[i];
        node.x += (prevX - node.x) * 0.32;
        node.y += (prevY - node.y) * 0.32;
        const el = trailRefs.current[i];
        if (el) {
          const scale = 1 - i / TRAIL;
          el.style.transform = `translate3d(${node.x.toFixed(2)}px, ${node.y.toFixed(2)}px, 0) scale(${scale.toFixed(2)})`;
          el.style.opacity = String(scale * 0.55);
        }
        prevX = node.x;
        prevY = node.y;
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

  const showTrail = quality.ambientEffects && !quality.reducedMotion;

  return (
    <div ref={rootRef} className="ob-cursor" aria-hidden="true">
      {showTrail &&
        Array.from({ length: TRAIL }, (_, i) => (
          <div
            key={i}
            ref={(el) => {
              trailRefs.current[i] = el;
            }}
            className="ob-cursor__pos"
          >
            <span className="ob-cursor__trail" />
          </div>
        ))}
      <div ref={haloRef} className="ob-cursor__pos">
        <span className="ob-cursor__halo" />
      </div>
      <div ref={starRef} className="ob-cursor__pos">
        <span className="ob-cursor__star" />
      </div>
    </div>
  );
};

export default Cursor;
