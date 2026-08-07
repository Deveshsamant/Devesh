import React, { useEffect, useRef } from 'react';
import { useHasFinePointer, usePointer } from '../../engine/usePointer';
import { useQuality } from '../../context/PremiumContext';

const SYNAPSES = 7;

/**
 * Firing cursor.
 *
 * Synapses do not trail the pointer — they are *dropped* at fixed points and
 * then fade in place, so moving the mouse leaves a decaying path of fired
 * nodes rather than a tail that follows you. That is the tenth and last
 * distinct cursor behaviour in the set.
 */
const Cursor = () => {
  const hasFinePointer = useHasFinePointer();
  const quality = useQuality();
  const rootRef = useRef(null);
  const coreRef = useRef(null);
  const ringRef = useRef(null);
  const synRefs = useRef([]);
  const pointer = usePointer();

  useEffect(() => {
    if (!hasFinePointer) return undefined;

    let raf = 0;
    let rx = 0;
    let ry = 0;
    let next = 0;
    let cooldown = 0;
    const fired = Array.from({ length: SYNAPSES }, () => ({ x: 0, y: 0, life: 0 }));

    const tick = () => {
      const p = pointer.current;

      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${p.sx}px, ${p.sy}px, 0)`;
      }

      rx += (p.sx - rx) * 0.16;
      ry += (p.sy - ry) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
      }

      const speed = Math.hypot(p.vx, p.vy);
      cooldown -= 1;

      // Drop a synapse at the current position, then leave it there.
      if (speed > 3 && cooldown <= 0) {
        const slot = fired[next % SYNAPSES];
        slot.x = p.sx;
        slot.y = p.sy;
        slot.life = 1;
        next += 1;
        cooldown = 4;
      }

      fired.forEach((syn, i) => {
        if (syn.life > 0) syn.life -= 0.022;
        const el = synRefs.current[i];
        if (el) {
          const life = Math.max(0, syn.life);
          // Fixed position, growing scale, fading opacity — a node firing
          // and settling, not a particle in flight.
          el.style.transform = `translate3d(${syn.x}px, ${syn.y}px, 0) scale(${(0.6 + (1 - life) * 1.6).toFixed(2)})`;
          el.style.opacity = String(life * 0.7);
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

  const showSynapses = quality.ambientEffects && !quality.reducedMotion;

  return (
    <div ref={rootRef} className="nu-cursor" aria-hidden="true">
      {showSynapses &&
        Array.from({ length: SYNAPSES }, (_, i) => (
          <div
            key={i}
            ref={(el) => {
              synRefs.current[i] = el;
            }}
            className="nu-cursor__pos"
          >
            <span className="nu-cursor__syn" />
          </div>
        ))}
      <div ref={ringRef} className="nu-cursor__pos">
        <span className="nu-cursor__ring" />
      </div>
      <div ref={coreRef} className="nu-cursor__pos">
        <span className="nu-cursor__core" />
      </div>
    </div>
  );
};

export default Cursor;
