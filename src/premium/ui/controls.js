import React, { useId } from 'react';

/**
 * Form primitives for the Control Center.
 *
 * These are real inputs (checkbox / radio / range) styled with CSS rather than
 * div-based fakes, so keyboard interaction, screen-reader announcements and
 * form semantics come for free instead of needing ARIA reconstruction.
 */

export const Toggle = ({ label, hint, checked, onChange, disabled }) => {
  const id = useId();
  return (
    <div className={`pv-cc__row${disabled ? ' is-disabled' : ''}`}>
      <label className="pv-cc__label" htmlFor={id}>
        <span className="pv-cc__label-text">{label}</span>
        {hint && <span className="pv-cc__hint">{hint}</span>}
      </label>
      <span className="pv-cc__switch">
        <input
          id={id}
          type="checkbox"
          checked={Boolean(checked)}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="pv-cc__switch-track" aria-hidden="true">
          <span className="pv-cc__switch-thumb" />
        </span>
      </span>
    </div>
  );
};

export const Segmented = ({ label, hint, value, options, onChange, disabled, name }) => {
  const groupName = useId();
  return (
    <div className={`pv-cc__row pv-cc__row--stack${disabled ? ' is-disabled' : ''}`}>
      <span className="pv-cc__label">
        <span className="pv-cc__label-text">{label}</span>
        {hint && <span className="pv-cc__hint">{hint}</span>}
      </span>
      <div className="pv-cc__segmented" role="radiogroup" aria-label={label}>
        {options.map((option) => {
          const id = `${groupName}-${option.value}`;
          return (
            <React.Fragment key={option.value}>
              <input
                id={id}
                type="radio"
                name={name || groupName}
                value={option.value}
                checked={value === option.value}
                disabled={disabled}
                onChange={() => onChange(option.value)}
              />
              <label htmlFor={id} className="pv-cc__segment">
                {option.label}
              </label>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export const Slider = ({
  label,
  hint,
  value,
  min = 0,
  max = 2,
  step = 0.05,
  onChange,
  disabled,
  format = (v) => `${Math.round(v * 100)}%`,
}) => {
  const id = useId();
  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;
  return (
    <div className={`pv-cc__row pv-cc__row--stack${disabled ? ' is-disabled' : ''}`}>
      <label className="pv-cc__label" htmlFor={id}>
        <span className="pv-cc__label-text">{label}</span>
        <span className="pv-cc__value">{format(value)}</span>
      </label>
      {hint && <span className="pv-cc__hint pv-cc__hint--block">{hint}</span>}
      <input
        id={id}
        className="pv-cc__slider"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        style={{ '--pv-fill': `${pct}%` }}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
};
