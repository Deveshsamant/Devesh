import React, { useEffect } from 'react';
import { useQuality } from '../../context/PremiumContext';

/**
 * Boot log.
 *
 * Lines are revealed on a stagger via animation-delay rather than state, so the
 * whole sequence costs zero renders after mount.
 */
const LINES = [
  'Wake up, Neo...',
  '',
  '> establishing uplink ......................... OK',
  '> decrypting construct ....................... OK',
  '> loading residual self-image ................ OK',
  '> mounting /dev/portfolio ..................... OK',
  '> spawning 7 build records .................... OK',
  '> rendering digital rain ...................... OK',
  '',
  'Follow the white rabbit.',
];

const Loader = ({ onDone }) => {
  const quality = useQuality();
  const skip = quality.reducedMotion;

  useEffect(() => {
    if (skip) {
      onDone();
      return undefined;
    }
    const timer = setTimeout(onDone, 3400);
    return () => clearTimeout(timer);
  }, [onDone, skip]);

  if (skip) return null;

  return (
    <div className="mx-boot" role="status" aria-live="polite">
      <p className="pv-visually-hidden">Loading the Matrix terminal</p>
      {LINES.map((line, index) => (
        <p
          key={index}
          className="mx-boot__line"
          style={{ animationDelay: `${index * 0.24}s` }}
          aria-hidden="true"
        >
          {line || ' '}
        </p>
      ))}
    </div>
  );
};

export default Loader;
