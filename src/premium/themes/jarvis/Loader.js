import React, { useEffect, useState } from 'react';
import { useQuality } from '../../context/PremiumContext';

const CHECKS = [
  'Reactor output nominal',
  'Telemetry link established',
  'Targeting array calibrated',
  'Interface ready',
];

/** Reactor spin-up: concentric rings, a pulsing core, and a check sequence. */
const Loader = ({ onDone }) => {
  const quality = useQuality();
  const skip = quality.reducedMotion;
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (skip) {
      onDone();
      return undefined;
    }

    const timers = CHECKS.map((_, index) =>
      setTimeout(() => setStep(index + 1), 350 + index * 520)
    );
    const done = setTimeout(onDone, 3200);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(done);
    };
  }, [onDone, skip]);

  if (skip) return null;

  return (
    <div className="jv-boot" role="status" aria-live="polite">
      <div className="jv-boot__rings" aria-hidden="true">
        <span className="jv-boot__ring" />
        <span className="jv-boot__ring" />
        <span className="jv-boot__ring" />
        <span className="jv-boot__core" />
      </div>

      <div className="jv-boot__lines">
        <p className="pv-visually-hidden">Starting the J.A.R.V.I.S. interface</p>
        {CHECKS.map((check, index) => (
          <p
            key={check}
            className="jv-mono"
            style={{
              opacity: step > index ? 1 : 0.15,
              transition: 'opacity 0.3s ease',
              lineHeight: 2,
            }}
            aria-hidden="true"
          >
            {check}
            <span style={{ color: 'var(--pv-accent-2)', marginLeft: '0.75rem' }}>
              {step > index ? 'OK' : '···'}
            </span>
          </p>
        ))}
      </div>
    </div>
  );
};

export default Loader;
