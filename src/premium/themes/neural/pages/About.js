import React from 'react';
import { interests, profile, skillCategories, timeline } from '../../../data';
import { useReveal } from '../../../engine/interactions';

/**
 * Skills as activation rows.
 *
 * Tenth and final presentation of the same 23 numbers: a row of cells whose
 * *opacity* carries the value, the way a heat-map row in a model summary does.
 * Every other theme encoded level as length, count or angle — this is the only
 * one that uses brightness.
 */
const CELLS = 12;

const Activation = ({ skill }) => {
  const [ref, visible] = useReveal();

  return (
    <li className="nu-act" ref={ref}>
      <div className="nu-act__head">
        <span>{skill.name}</span>
        <span className="nu-act__val">{(skill.level / 100).toFixed(2)}</span>
      </div>
      <div
        className="nu-act__row"
        role="meter"
        aria-valuenow={skill.level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={skill.name}
      >
        {Array.from({ length: CELLS }, (_, i) => {
          // Cells past the value stay near-dark; cells within it ramp up, so
          // the row reads as a gradient rather than a hard cut.
          const threshold = ((i + 1) / CELLS) * 100;
          const on = visible && threshold <= skill.level;
          const partial = visible && !on && threshold - 100 / CELLS < skill.level;
          return (
            <span
              key={i}
              className="nu-act__cell"
              style={{
                opacity: on ? 0.35 + (i / CELLS) * 0.65 : partial ? 0.2 : 0.08,
                transitionDelay: `${i * 40}ms`,
              }}
            />
          );
        })}
      </div>
    </li>
  );
};

const About = () => (
  <div className="nu-page">
    <p className="nu-tag">Identity</p>
    <h1 className="nu-title" style={{ margin: '1.25rem 0', fontSize: 'clamp(2.2rem,6vw,4.4rem)' }}>
      {profile.firstName} <strong>{profile.lastName}</strong>
    </h1>
    <p className="nu-lede">{profile.mission}</p>

    <h2 className="nu-section-title" style={{ marginTop: '4rem' }}>
      Training pathway
    </h2>
    <ol className="nu-path">
      {timeline.map((entry) => (
        <li key={entry.id} className="nu-node">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0.75rem' }}>
            <h3 className="nu-node__title">{entry.title}</h3>
            <span className="nu-chip" style={{ marginLeft: 'auto' }}>
              {entry.metric}
            </span>
          </div>
          <p className="nu-meta" style={{ marginTop: '0.4rem' }}>
            {entry.org} · {entry.period}
          </p>
          <p className="nu-body" style={{ marginTop: '0.75rem', fontSize: '0.88rem' }}>
            {entry.description}
          </p>
          <ul className="nu-chips">
            {entry.tags.map((tag) => (
              <li key={tag} className="nu-chip">
                {tag}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>

    <h2 className="nu-section-title" style={{ marginTop: '4rem' }}>
      Layer activations
    </h2>
    <div className="nu-grid">
      {skillCategories.map((category) => (
        <div key={category.id} className="nu-node">
          <p className="nu-tag" style={{ color: category.accent }}>
            {category.title}
          </p>
          <ul className="nu-acts">
            {category.skills.map((skill) => (
              <Activation key={skill.name} skill={skill} />
            ))}
          </ul>
        </div>
      ))}
    </div>

    <h2 className="nu-section-title" style={{ marginTop: '4rem' }}>
      Latent interests
    </h2>
    <div className="nu-grid">
      {interests.map((interest) => (
        <div key={interest.id} className="nu-node">
          <h3 className="nu-node__title">{interest.title}</h3>
          <p className="nu-body" style={{ marginTop: '0.7rem', fontSize: '0.88rem' }}>
            {interest.description}
          </p>
        </div>
      ))}
    </div>
  </div>
);

export default About;
