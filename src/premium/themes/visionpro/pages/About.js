import React from 'react';
import { interests, profile, skillCategories, timeline } from '../../../data';
import { useReveal } from '../../../engine/interactions';

/** Skills as calm capsule meters — no gauges, no stars, no weapon stats. */
const Skill = ({ skill }) => {
  const [ref, visible] = useReveal();

  return (
    <li className="vp-skill" ref={ref}>
      <div className="vp-skill__head">
        <span>{skill.name}</span>
        <span className="vp-skill__pct">{skill.level}%</span>
      </div>
      <div
        className="vp-skill__track"
        role="meter"
        aria-valuenow={skill.level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={skill.name}
      >
        <div className="vp-skill__fill" style={{ width: visible ? `${skill.level}%` : 0 }} />
      </div>
    </li>
  );
};

const About = () => (
  <div className="vp-page">
    <div className="pv-container">
      <p className="vp-eyebrow">About</p>
      <h1 className="vp-title" style={{ marginTop: '0.75rem', fontSize: 'clamp(2.2rem,6vw,4rem)' }}>
        {profile.firstName} <em>{profile.lastName}</em>
      </h1>
      <p className="vp-lede" style={{ marginTop: '1.25rem' }}>
        {profile.mission}
      </p>

      <h2 className="vp-section-title" style={{ marginTop: '4.5rem' }}>
        Education
      </h2>
      <ol className="vp-timeline">
        {timeline.map((entry) => (
          <li key={entry.id} className="vp-glass">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'baseline',
                gap: '0.75rem',
              }}
            >
              <h3 className="vp-card__title">{entry.title}</h3>
              <span className="vp-pill" style={{ marginLeft: 'auto' }}>
                {entry.metric}
              </span>
            </div>
            <p className="vp-meta" style={{ marginTop: '0.35rem' }}>
              {entry.org} · {entry.period}
            </p>
            <p className="vp-body" style={{ marginTop: '0.8rem', fontSize: '0.9rem' }}>
              {entry.description}
            </p>
            <ul className="vp-pills" style={{ marginTop: '1rem' }}>
              {entry.tags.map((tag) => (
                <li key={tag} className="vp-pill">
                  {tag}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <h2 className="vp-section-title" style={{ marginTop: '4.5rem' }}>
        Skills
      </h2>
      <div className="vp-grid">
        {skillCategories.map((category) => (
          <div key={category.id} className="vp-glass">
            <p className="vp-eyebrow" style={{ color: category.accent }}>
              {category.title}
            </p>
            <ul style={{ marginTop: '0.75rem' }}>
              {category.skills.map((skill) => (
                <Skill key={skill.name} skill={skill} />
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h2 className="vp-section-title" style={{ marginTop: '4.5rem' }}>
        Interests
      </h2>
      <div className="vp-grid">
        {interests.map((interest) => (
          <div key={interest.id} className="vp-glass">
            <h3 className="vp-card__title">{interest.title}</h3>
            <p className="vp-body" style={{ marginTop: '0.7rem', fontSize: '0.9rem' }}>
              {interest.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default About;
