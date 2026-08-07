import React, { useEffect } from 'react';
import { useQuality } from '../../context/PremiumContext';

/** Three glass panes springing into alignment — a spatial-OS cold start. */
const Loader = ({ onDone }) => {
  const quality = useQuality();
  const skip = quality.reducedMotion;

  useEffect(() => {
    if (skip) {
      onDone();
      return undefined;
    }
    const timer = setTimeout(onDone, 2700);
    return () => clearTimeout(timer);
  }, [onDone, skip]);

  if (skip) return null;

  return (
    <div className="vp-boot" role="status" aria-live="polite">
      <div style={{ display: 'grid', gap: '2rem', placeItems: 'center' }}>
        <div className="vp-boot__panes" aria-hidden="true">
          <span className="vp-boot__pane" />
          <span className="vp-boot__pane" />
          <span className="vp-boot__pane" />
        </div>
        <p className="vp-meta">Preparing your space</p>
      </div>
    </div>
  );
};

export default Loader;
