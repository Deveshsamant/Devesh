import React, { useEffect, useState } from 'react';
import { useQuality } from '../../context/PremiumContext';

const LINES = [
  'Unrolling the map…',
  'Waking the dragon…',
  'Lighting the keep…',
  'Your quest begins.',
];

/** Rune circle: two counter-rotating dashed rings around a pulsing sigil. */
const Loader = ({ onDone }) => {
  const quality = useQuality();
  const skip = quality.reducedMotion;
  const [line, setLine] = useState(0);

  useEffect(() => {
    if (skip) {
      onDone();
      return undefined;
    }
    const timers = LINES.map((_, index) => setTimeout(() => setLine(index), index * 700));
    const done = setTimeout(onDone, 3200);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(done);
    };
  }, [onDone, skip]);

  if (skip) return null;

  return (
    <div className="rl-boot" role="status" aria-live="polite">
      <div className="rl-boot__rune" aria-hidden="true">
        <span className="rl-boot__ring" />
        <span className="rl-boot__ring" />
        <span className="rl-boot__sigil" />
      </div>
      <p className="rl-boot__label">{LINES[line]}</p>
    </div>
  );
};

export default Loader;
