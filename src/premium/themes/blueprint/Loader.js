import React, { useEffect, useMemo } from 'react';
import { useQuality } from '../../context/PremiumContext';

/**
 * Plotter drawing itself.
 *
 * Lines lay down in sequence via staggered animation-delay — no state, no
 * timers per line, so the whole sequence costs one render.
 */
const Loader = ({ onDone }) => {
  const quality = useQuality();
  const skip = quality.reducedMotion;

  const lines = useMemo(
    () => [
      { top: '18%', left: '10%', width: '80%', height: '1px', delay: 0.1 },
      { top: '18%', left: '10%', width: '1px', height: '64%', delay: 0.35 },
      { top: '82%', left: '10%', width: '80%', height: '1px', delay: 0.6 },
      { top: '18%', left: '90%', width: '1px', height: '64%', delay: 0.85 },
      { top: '40%', left: '22%', width: '30%', height: '1px', delay: 1.15 },
      { top: '40%', left: '22%', width: '1px', height: '30%', delay: 1.35 },
      { top: '70%', left: '22%', width: '30%', height: '1px', delay: 1.55 },
      { top: '55%', left: '60%', width: '24%', height: '1px', delay: 1.75 },
      { top: '30%', left: '60%', width: '1px', height: '25%', delay: 1.95 },
    ],
    []
  );

  useEffect(() => {
    if (skip) {
      onDone();
      return undefined;
    }
    const timer = setTimeout(onDone, 3100);
    return () => clearTimeout(timer);
  }, [onDone, skip]);

  if (skip) return null;

  return (
    <div className="bp-boot" role="status" aria-live="polite">
      <div className="bp-boot__frame" aria-hidden="true">
        {lines.map((line, i) => (
          <span
            key={i}
            className="bp-boot__line"
            style={{
              top: line.top,
              left: line.left,
              width: line.width,
              height: line.height,
              animationDelay: `${line.delay}s`,
              // Vertical lines scale on Y, horizontals on X.
              transformOrigin: line.height === '1px' ? 'left center' : 'center top',
              animationName: line.height === '1px' ? 'bp-draw' : 'bp-draw-v',
            }}
          />
        ))}
      </div>
      <p className="bp-boot__label">Setting out</p>
    </div>
  );
};

export default Loader;
