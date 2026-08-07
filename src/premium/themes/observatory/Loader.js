import React, { useEffect } from 'react';
import { useQuality } from '../../context/PremiumContext';
import { profile } from '../../data';

/** Telescope calibration: two counter-rotating rings settling on focus. */
const Loader = ({ onDone }) => {
  const quality = useQuality();
  const skip = quality.reducedMotion;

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
    <div className="ob-boot" role="status" aria-live="polite">
      <div style={{ display: 'grid', gap: '1.75rem', placeItems: 'center' }}>
        <div className="ob-boot__aperture" aria-hidden="true">
          <span className="ob-nav__orb" style={{ width: '1.4rem', height: '1.4rem' }} />
        </div>
        <p className="ob-boot__label">
          Calibrating aperture
          <br />
          <span className="ob-meta">Resolving {profile.name}</span>
        </p>
      </div>
    </div>
  );
};

export default Loader;
