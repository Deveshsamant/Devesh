import React from 'react';
import { interests, profile, skillCategories, timeline } from '../../../data';
import { useReveal } from '../../../engine/interactions';

/**
 * Skills as pressure gauges.
 *
 * Eighth presentation of the same 23 numbers, and the only vertical one in the
 * set: water rising in a tube, with a sloshing meniscus on the surface.
 */
const Gauge = ({ skill }) => {
  const [ref, visible] = useReveal();

  return (
    <div className="at-gauge" ref={ref}>
      <div
        className="at-gauge__tube"
        role="meter"
        aria-valuenow={skill.level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={skill.name}
      >
        <div className="at-gauge__fill" style={{ height: visible ? `${skill.level}%` : 0 }} />
      </div>
      <span className="at-gauge__pct">{skill.level}</span>
      <span className="at-gauge__label">{skill.name}</span>
    </div>
  );
};

const About = () => (
  <div className="at-page" style={{ textAlign: 'center' }}>
    <div className="pv-container">
      <p className="at-eyebrow">The diver</p>
      <h1 className="at-title" style={{ margin: '1.25rem auto', fontSize: 'clamp(2.2rem,6vw,4.4rem)' }}>
        {profile.firstName} <strong>{profile.lastName}</strong>
      </h1>
      <p className="at-lede" style={{ margin: '0 auto' }}>
        {profile.mission}
      </p>

      <h2 className="at-section-title" style={{ marginTop: '4.5rem' }}>
        The current
      </h2>
      <ol className="at-current" style={{ textAlign: 'left' }}>
        {timeline.map((entry) => (
          <li key={entry.id} className="at-bubble at-bubble--soft">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0.75rem' }}>
              <h3 className="at-pod__title">{entry.title}</h3>
              <span className="at-tag" style={{ marginLeft: 'auto' }}>
                {entry.metric}
              </span>
            </div>
            <p className="at-meta" style={{ marginTop: '0.35rem' }}>
              {entry.org} · {entry.period}
            </p>
            <p className="at-body" style={{ marginTop: '0.8rem', fontSize: '0.9rem' }}>
              {entry.description}
            </p>
            <ul className="at-tags" style={{ justifyContent: 'flex-start', marginTop: '1rem' }}>
              {entry.tags.map((tag) => (
                <li key={tag} className="at-tag">
                  {tag}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <h2 className="at-section-title" style={{ marginTop: '4.5rem' }}>
        Pressure readings
      </h2>
      <div
        style={{
          display: 'grid',
          gap: '1.5rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 18rem), 1fr))',
          marginTop: '2.5rem',
        }}
      >
        {skillCategories.map((category) => (
          <div key={category.id} className="at-bubble at-bubble--soft">
            <p className="at-eyebrow" style={{ color: category.accent }}>
              {category.title}
            </p>
            <div className="at-gauges">
              {category.skills.map((skill) => (
                <Gauge key={skill.name} skill={skill} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <h2 className="at-section-title" style={{ marginTop: '4.5rem' }}>
        Above water
      </h2>
      <div
        style={{
          display: 'grid',
          gap: '1.5rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 17rem), 1fr))',
          marginTop: '2.5rem',
          textAlign: 'left',
        }}
      >
        {interests.map((interest) => (
          <div key={interest.id} className="at-bubble at-bubble--soft">
            <h3 className="at-pod__title">{interest.title}</h3>
            <p className="at-body" style={{ marginTop: '0.7rem', fontSize: '0.9rem' }}>
              {interest.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default About;
