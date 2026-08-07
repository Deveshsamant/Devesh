import React, { useEffect, useRef } from 'react';
import { useHasFinePointer, usePointer } from '../../engine/usePointer';
import { useQuality } from '../../context/PremiumContext';

const TRAIL = 10;

/**
 * Droplet cursor leaving a wake of bubbles.
 *
 * Unlike the Observatory's comet (which chases the path) and the Realm's sparks
 * (which fire perpendicular), these drift *upward* after being left behind —
 * they are buoyant, so the trail curls above the path rather than following it.
 */
const Cursor = () => {
  const hasFinePointer = useHasFinePointer();
  const quality = useQuality();
  const rootRef = useRef(null);
  const dropRef = useRef(null);
  const rippleRef = useRef(null);
  const trailRefs = useRef([]);
  const pointer = usePointer();

  useEffect(() => {
    if (!hasFinePointer) return undefined;

    let raf = 0;
    let rx = 0;
    let ry = 0;
    const bubbles = Array.from({ length: TRAIL }, () => ({ x: 0, y: 0, life: 0, drift: 0 }));
    let spawn = 0;

    const tick = () => {
      const p = pointer.current;

      if (dropRef.current) {
        dropRef.current.style.transform = `translate3d(${p.sx}px, ${p.sy}px, 0)`;
      }

      rx += (p.sx - rx) * 0.14;
      ry += (p.sy - ry) * 0.14;
      if (rippleRef.current) {
        rippleRef.current.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
      }

      const speed = Math.hypot(p.vx, p.vy);

      // Only shed a bubble when actually moving, and at a limited rate.
      spawn -= 1;
      if (speed > 1.5 && spawn <= 0) {
        const dead = bubbles.find((b) => b.life <= 0);
        if (dead) {
          dead.life = 1;
          dead.x = p.sx + (Math.random() - 0.5) * 10;
          dead.y = p.sy + (Math.random() - 0.5) * 10;
          dead.drift = (Math.random() - 0.5) * 0.8;
          spawn = 3;
        }
      }

      bubbles.forEach((bubble, i) => {
        if (bubble.life > 0) {
          bubble.life -= 0.018;
          // Buoyancy plus a little lateral wobble.
          bubble.y -= 0.9;
          bubble.x += bubble.drift;
        }
        const el = trailRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${bubble.x.toFixed(1)}px, ${bubble.y.toFixed(1)}px, 0) scale(${Math.max(0, bubble.life).toFixed(2)})`;
          el.style.opacity = String(Math.max(0, bubble.life) * 0.6);
        }
      });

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
    <div ref={rootRef} className="at-cursor" aria-hidden="true">
      {showTrail &&
        Array.from({ length: TRAIL }, (_, i) => (
          <div
            key={i}
            ref={(el) => {
              trailRefs.current[i] = el;
            }}
            className="at-cursor__pos"
          >
            <span className="at-cursor__trail" />
          </div>
        ))}
      <div ref={rippleRef} className="at-cursor__pos">
        <span className="at-cursor__ripple" />
      </div>
      <div ref={dropRef} className="at-cursor__pos">
        <span className="at-cursor__drop" />
      </div>
    </div>
  );
};

export default Cursor;
