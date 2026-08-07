import React from 'react';
import { interests, profile, skillCategories, timeline } from '../../../data';
import { useReveal } from '../../../engine/interactions';

/**
 * Skills as dimensioned lengths.
 *
 * Ninth presentation of the same 23 numbers, and the only one that expresses
 * level as a *measured distance* — witness lines at each end, a rule between
 * them, and a numeric callout, exactly as a drawing dimensions anything.
 */
const Measure = ({ skill }) => {
  const [ref, visible] = useReveal();

  return (
    <li className="bp-measure" ref={ref}>
      <div className="bp-measure__head">
        <span>{skill.name}</span>
        <span className="bp-measure__value">{skill.level} / 100</span>
      </div>
      <div
        className="bp-measure__line"
        style={{ '--bp-len': visible ? `${skill.level}%` : '0%' }}
        role="meter"
        aria-valuenow={skill.level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={skill.name}
      />
    </li>
  );
};

const About = () => (
  <div className="bp-page">
    <div className="pv-container">
      <p className="bp-label">Sheet A-101 · Specification</p>
      <h1 className="bp-title" style={{ margin: '1.25rem 0', fontSize: 'clamp(2rem,6vw,4rem)' }}>
        {profile.firstName} <em>{profile.lastName}</em>
      </h1>
      <p className="bp-body">{profile.mission}</p>

      <h2 className="bp-section-title" style={{ marginTop: '3.5rem' }}>
        Programme schedule
      </h2>
      <ol className="bp-schedule">
        {timeline.map((entry, i) => (
          <li key={entry.id} className="bp-schedule__row">
            <div className="bp-schedule__head">
              <span className="bp-schedule__ref">S-{String(i + 1).padStart(3, '0')}</span>
              <strong style={{ letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                {entry.title}
              </strong>
              <span className="bp-dim" style={{ marginLeft: 'auto' }}>
                {entry.period} · {entry.metric}
              </span>
            </div>
            <p className="bp-dim">{entry.org}</p>
            <p className="bp-body" style={{ marginTop: '0.5rem', fontSize: '0.86rem' }}>
              {entry.description}
            </p>
            <ul className="bp-specs" style={{ marginTop: '0.6rem' }}>
              {entry.tags.map((tag) => (
                <li key={tag} className="bp-spec">
                  {tag}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <h2 className="bp-section-title" style={{ marginTop: '3.5rem' }}>
        Schedule of finishes
      </h2>
      <div className="bp-grid">
        {skillCategories.map((category, i) => (
          <div key={category.id} className="bp-sheet">
            <div className="bp-sheet__body">
              <p className="bp-label" style={{ color: category.accent }}>
                {category.title}
              </p>
              <ul style={{ marginTop: '0.85rem' }}>
                {category.skills.map((skill) => (
                  <Measure key={skill.name} skill={skill} />
                ))}
              </ul>
            </div>
            <div className="bp-sheet__block">
              <strong>F-{String(i + 1).padStart(3, '0')}</strong>
              <span>{category.skills.length} items</span>
            </div>
          </div>
        ))}
      </div>

      <h2 className="bp-section-title" style={{ marginTop: '3.5rem' }}>
        General notes
      </h2>
      <div className="bp-grid">
        {interests.map((interest, i) => (
          <div key={interest.id} className="bp-sheet">
            <div className="bp-sheet__body">
              <h3 className="bp-elev__title">{interest.title}</h3>
              <p className="bp-body" style={{ marginTop: '0.6rem', fontSize: '0.86rem' }}>
                {interest.description}
              </p>
            </div>
            <div className="bp-sheet__block">
              <strong>N-{String(i + 1).padStart(3, '0')}</strong>
              <span>Note</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default About;
