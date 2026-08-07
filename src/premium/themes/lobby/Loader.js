import React, { useEffect, useState } from 'react';
import { useQuality } from '../../context/PremiumContext';

/**
 * Engine-style loading screen: a rotating hint, a large percentage, and a
 * determinate bar. The percentage is driven by a rAF ramp matched to the CSS
 * bar animation so the two never disagree — a loading screen whose number and
 * bar contradict each other is worse than neither.
 */
const HINTS = [
  'Every project here ships. Nothing on this site is a mockup.',
  'The Chess ratings on the Career screen are pulled live from Chess.com.',
  'Press the Themes button any time to change the entire site.',
  'Tip: the graphics preset adapts to your hardware automatically.',
];

const DURATION = 3000;

const Loader = ({ onDone }) => {
  const quality = useQuality();
  const skip = quality.reducedMotion;
  const [pct, setPct] = useState(0);
  const [hint] = useState(() => HINTS[Math.floor(Math.random() * HINTS.length)]);

  useEffect(() => {
    if (skip) {
      onDone();
      return undefined;
    }

    let raf = 0;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - start) / DURATION);
      // Matches the cubic-bezier(0.4, 0, 0.2, 1) of the CSS bar closely enough
      // that the number and the bar stay in step.
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setPct(Math.round(eased * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    const timer = setTimeout(onDone, DURATION + 550);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [onDone, skip]);

  if (skip) return null;

  return (
    <div className="lb-boot" role="status" aria-live="polite">
      <p className="lb-boot__hint">
        <span className="lb-eyebrow">
          <span>Loading</span>
        </span>
        <br />
        <span style={{ display: 'inline-block', marginTop: '1rem' }}>{hint}</span>
      </p>

      <p className="lb-boot__pct" aria-hidden="true">
        {pct}
        <span style={{ fontSize: '0.35em' }}>%</span>
      </p>
      <div className="lb-boot__bar" aria-hidden="true">
        <i />
      </div>
    </div>
  );
};

export default Loader;
