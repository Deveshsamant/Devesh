import React from 'react';
import { useReveal } from '../../../engine/interactions';

const RADIUS = 26;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Radial skill gauge.
 *
 * Fifth presentation of the same skill numbers: system cells (Cyberpunk),
 * stellar magnitude (Observatory), weapon bars (Lobby), capsule meters
 * (Vision Pro), and here a dashed-arc instrument. Animated via
 * stroke-dashoffset so it sweeps around rather than growing sideways.
 */
const Gauge = ({ skill }) => {
  const [ref, visible] = useReveal();
  const offset = CIRCUMFERENCE * (1 - (visible ? skill.level : 0) / 100);

  return (
    <div className="jv-gauge" ref={ref}>
      <svg viewBox="0 0 60 60" role="meter" aria-valuenow={skill.level} aria-valuemin={0} aria-valuemax={100} aria-label={skill.name}>
        <circle className="jv-gauge__track" cx="30" cy="30" r={RADIUS} />
        <circle
          className="jv-gauge__value"
          cx="30"
          cy="30"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <p className="jv-gauge__num" aria-hidden="true">
        {skill.level}
      </p>
      <p className="jv-gauge__label">{skill.name}</p>
    </div>
  );
};

export default Gauge;
