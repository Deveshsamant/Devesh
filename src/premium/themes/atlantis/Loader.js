import React, { useEffect, useMemo } from 'react';
import { useQuality } from '../../context/PremiumContext';

/** Bubbles rising to the surface. */
const Loader = ({ onDone }) => {
  const quality = useQuality();
  const skip = quality.reducedMotion;

  // Sizes and offsets are fixed per mount so the animation is deterministic
  // rather than reshuffling on every re-render.
  const bubbles = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        size: 0.6 + ((i * 7) % 5) * 0.42,
        left: 5 + ((i * 37) % 85),
        delay: (i * 0.24) % 2.2,
      })),
    []
  );

  useEffect(() => {
    if (skip) {
      onDone();
      return undefined;
    }
    const timer = setTimeout(onDone, 3000);
    return () => clearTimeout(timer);
  }, [onDone, skip]);

  if (skip) return null;

  return (
    <div className="at-boot" role="status" aria-live="polite">
      <div className="at-boot__bubbles" aria-hidden="true">
        {bubbles.map((bubble, i) => (
          <span
            key={i}
            className="at-boot__bubble"
            style={{
              width: `${bubble.size}rem`,
              height: `${bubble.size}rem`,
              left: `${bubble.left}%`,
              animationDelay: `${bubble.delay}s`,
            }}
          />
        ))}
      </div>
      <p className="at-boot__label">Descending…</p>
    </div>
  );
};

export default Loader;
