import React, { useEffect, useState } from 'react';
import { useQuality } from '../../context/PremiumContext';

/**
 * Boot sequence.
 *
 * Lines appear on a stagger and the bar fills over 2.4s, then the whole screen
 * fades via CSS animation. `onDone` fires on a timer rather than an
 * animationend listener because the element is removed by the parent — waiting
 * for an event on a node that is about to unmount is a race.
 */
const LINES = [
  ['[ OK ]', 'Neural link established', '12ms'],
  ['[ OK ]', 'District grid online', '48 sectors'],
  ['[ OK ]', 'Holographic shell mounted', 'v20.99'],
  ['[ OK ]', 'Portfolio daemon started', 'ready'],
];

const Loader = ({ onDone }) => {
  const quality = useQuality();
  const [skip] = useState(() => quality.reducedMotion);

  useEffect(() => {
    // Reduced motion gets the content immediately rather than a shortened
    // animation — the request is to not animate, not to animate faster.
    if (skip) {
      onDone();
      return undefined;
    }
    const timer = setTimeout(onDone, 3100);
    return () => clearTimeout(timer);
  }, [onDone, skip]);

  if (skip) return null;

  return (
    <div className="cp-boot" role="status" aria-live="polite">
      <div className="cp-boot__inner">
        <p className="pv-visually-hidden">Loading the Cyberpunk 2099 command center</p>
        {LINES.map(([status, label, meta], index) => (
          <div
            key={label}
            className="cp-boot__line"
            style={{ animationDelay: `${0.25 + index * 0.42}s` }}
            aria-hidden="true"
          >
            <span>{status}</span>
            <span>{label}</span>
            <strong>{meta}</strong>
          </div>
        ))}
        <div className="cp-boot__bar" aria-hidden="true">
          <i />
        </div>
      </div>
    </div>
  );
};

export default Loader;
