import React from 'react';
import { useMagnetic } from '../engine/interactions';
import './LaunchButton.css';

/**
 * Persistent entry point to the Control Center.
 *
 * Every theme replaces the navigation, so there is no shared nav slot to put
 * this in — it floats, at a fixed corner, above the theme's own stacking
 * contexts. It is the one piece of chrome that looks the same in all ten themes
 * on purpose: it is the escape hatch, and an escape hatch that camouflages
 * itself is a bad escape hatch.
 */
const LaunchButton = ({ onClick, hidden }) => {
  const ref = useMagnetic({ strength: 0.25, radius: 90 });

  return (
    <div className={`pv-launch${hidden ? ' is-hidden' : ''}`}>
      <button
        ref={ref}
        type="button"
        className="pv-launch__btn"
        onClick={onClick}
        aria-label="Open premium theme control center"
      >
        <span className="pv-launch__icon" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="pv-launch__label">Themes</span>
      </button>
    </div>
  );
};

export default React.memo(LaunchButton);
