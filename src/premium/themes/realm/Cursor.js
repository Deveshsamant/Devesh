import React, { useEffect, useRef } from 'react';
import { useHasFinePointer, usePointer } from '../../engine/usePointer';
import { useQuality } from '../../context/PremiumContext';

const SPARKS = 6;

/**
 * Rune cursor with a trail of magic sparks.
 *
 * The sparks scatter perpendicular to the direction of travel rather than
 * simply chasing the pointer, so a fast flick throws them outward like embers
 * off a torch. That perpendicular offset is what distinguishes it from the
 * Observatory's comet tail, which follows the path exactly.
 */
const Cursor = () => {
  const hasFinePointer = useHasFinePointer();
  const quality = useQuality();
  const rootRef = useRef(null);
  const runeRef = useRef(null);
  const haloRef = useRef(null);
  const sparkRefs = useRef([]);
  const pointer = usePointer();

  useEffect(() => {
    if (!hasFinePointer) return undefined;

    let raf = 0;
    let haloX = 0;
    let haloY = 0;
    const sparks = Array.from({ length: SPARKS }, () => ({ x: 0, y: 0, life: 0 }));

    const tick = () => {
      const p = pointer.current;

      if (runeRef.current) {
        runeRef.current.style.transform = `translate3d(${p.sx}px, ${p.sy}px, 0)`;
      }

      haloX += (p.sx - haloX) * 0.17;
      haloY += (p.sy - haloY) * 0.17;
      if (haloRef.current) {
        haloRef.current.style.transform = `translate3d(${haloX.toFixed(2)}px, ${haloY.toFixed(2)}px, 0)`;
      }

      const speed = Math.hypot(p.vx, p.vy);

      sparks.forEach((spark, i) => {
        spark.life -= 0.02;
        if (spark.life <= 0) {
          // Respawn at the pointer, thrown perpendicular to travel.
          spark.life = 1;
          const perpX = -p.vy;
          const perpY = p.vx;
          const spread = (Math.random() - 0.5) * 2;
          spark.x = p.sx + perpX * spread * 0.35;
          spark.y = p.sy + perpY * spread * 0.35;
        }
        // Drift upward like an ember once thrown.
        spark.y -= 0.35;

        const el = sparkRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${spark.x.toFixed(1)}px, ${spark.y.toFixed(1)}px, 0)`;
          el.style.opacity = String(Math.max(0, spark.life) * Math.min(1, speed / 6) * 0.85);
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

  const showSparks = quality.ambientEffects && !quality.reducedMotion;

  return (
    <div ref={rootRef} className="rl-cursor" aria-hidden="true">
      {showSparks &&
        Array.from({ length: SPARKS }, (_, i) => (
          <div
            key={i}
            ref={(el) => {
              sparkRefs.current[i] = el;
            }}
            className="rl-cursor__pos"
          >
            <span className="rl-cursor__spark" />
          </div>
        ))}
      <div ref={haloRef} className="rl-cursor__pos">
        <span className="rl-cursor__halo" />
      </div>
      <div ref={runeRef} className="rl-cursor__pos">
        <span className="rl-cursor__rune" />
      </div>
    </div>
  );
};

export default Cursor;
