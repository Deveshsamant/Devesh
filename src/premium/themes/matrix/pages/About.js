import React from 'react';
import { interests, profile, skillCategories, timeline } from '../../../data';
import { useReveal } from '../../../engine/interactions';

/**
 * Skills as load meters.
 *
 * Seventh presentation of the same 23 numbers: a segmented bar drawn like a
 * terminal graph, filling left to right on reveal.
 */
const CELLS = 20;

const Load = ({ skill }) => {
  const [ref, visible] = useReveal();
  const lit = Math.round((skill.level / 100) * CELLS);

  return (
    <li className="mx-load" ref={ref}>
      <div className="mx-load__head">
        <span>{skill.name}</span>
        <span className="mx-load__pct">{skill.level}%</span>
      </div>
      <div
        className="mx-load__bar"
        role="meter"
        aria-valuenow={skill.level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={skill.name}
      >
        {Array.from({ length: CELLS }, (_, i) => (
          <span
            key={i}
            className={`mx-load__cell${visible && i < lit ? ' is-on' : ''}`}
            style={{ transitionDelay: `${i * 22}ms` }}
          />
        ))}
      </div>
    </li>
  );
};

const About = () => (
  <div className="mx-page">
    <div className="pv-container">
      <p className="mx-prompt">
        <span>whoami --full</span>
      </p>

      <h1 className="mx-title" style={{ margin: '1rem 0', fontSize: 'clamp(1.7rem,5vw,3.4rem)' }}>
        {profile.firstName} <em>{profile.lastName}</em>
      </h1>
      <p className="mx-body">{profile.mission}</p>

      <h2 className="mx-section-title" style={{ marginTop: '3rem' }}>
        history
      </h2>
      <ol style={{ display: 'grid', gap: '0.75rem', marginTop: '1.5rem' }}>
        {timeline.map((entry) => (
          <li key={entry.id} className="mx-out">
            <div className="mx-out__head">
              <span style={{ color: 'var(--pv-accent)' }}>{entry.period}</span>
              <h3 className="mx-out__title">{entry.title}</h3>
              <span className="mx-out__meta">{entry.metric}</span>
            </div>
            <p className="mx-dim" style={{ marginTop: '0.25rem' }}>
              {entry.org}
            </p>
            <p className="mx-body" style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
              {entry.description}
            </p>
            <ul className="mx-flags" style={{ marginTop: '0.5rem' }}>
              {entry.tags.map((tag) => (
                <li key={tag} className="mx-flag">
                  {tag.toLowerCase()}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <h2 className="mx-section-title" style={{ marginTop: '3rem' }}>
        top
      </h2>
      <div
        style={{
          display: 'grid',
          gap: '1.5rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 17rem), 1fr))',
          marginTop: '1.5rem',
        }}
      >
        {skillCategories.map((category) => (
          <div key={category.id} className="mx-out">
            <p style={{ color: 'var(--pv-accent)', fontSize: '0.8rem' }}>{category.title}</p>
            <ul style={{ marginTop: '0.5rem' }}>
              {category.skills.map((skill) => (
                <Load key={skill.name} skill={skill} />
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h2 className="mx-section-title" style={{ marginTop: '3rem' }}>
        cat interests.log
      </h2>
      <div
        style={{
          display: 'grid',
          gap: '1rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 17rem), 1fr))',
          marginTop: '1.5rem',
        }}
      >
        {interests.map((interest) => (
          <div key={interest.id} className="mx-out">
            <h3 className="mx-out__title">{interest.title}</h3>
            <p className="mx-body" style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
              {interest.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default About;
