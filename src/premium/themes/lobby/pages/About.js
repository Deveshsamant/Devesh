import React from 'react';
import { interests, profile, skillCategories, timeline } from '../../../data';
import { useReveal } from '../../../engine/interactions';

/** Skills as weapon stats: a skewed bar that fills on reveal. */
const Stat = ({ skill }) => {
  const [ref, visible] = useReveal();

  return (
    <li className="lb-stat" ref={ref}>
      <div className="lb-stat__head">
        <span>{skill.name}</span>
        <span className="lb-stat__num">{skill.level}</span>
      </div>
      <div
        className="lb-stat__track"
        role="meter"
        aria-valuenow={skill.level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={skill.name}
      >
        <div className="lb-stat__fill" style={{ width: visible ? `${skill.level}%` : 0 }} />
      </div>
    </li>
  );
};

const About = () => (
  <div className="lb-page">
    <span className="lb-eyebrow">
      <span>Operator file</span>
    </span>

    <h1 className="lb-title" style={{ margin: '1.25rem 0 1rem', fontSize: 'clamp(2.5rem,8vw,6rem)' }}>
      {profile.firstName} <em>{profile.lastName}</em>
    </h1>

    <p className="lb-body">{profile.mission}</p>

    <h2 className="lb-section-title" style={{ marginTop: '4rem' }}>
      Match history
    </h2>
    <ol className="lb-history">
      {timeline.map((entry) => (
        <li key={entry.id} className="lb-match">
          <div className="lb-match__head">
            <span className="lb-meta">{entry.period}</span>
            <strong style={{ fontSize: '1.05rem' }}>{entry.title}</strong>
            <span className="lb-match__score">{entry.metric}</span>
          </div>
          <p className="lb-meta" style={{ letterSpacing: '0.12em' }}>
            {entry.org}
          </p>
          <p className="lb-body" style={{ marginTop: '0.5rem', fontSize: '0.86rem' }}>
            {entry.description}
          </p>
          <ul className="lb-chips" style={{ marginTop: '0.6rem' }}>
            {entry.tags.map((tag) => (
              <li key={tag} className="lb-chip">
                {tag}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>

    <h2 className="lb-section-title" style={{ marginTop: '4rem' }}>
      Skill tree
    </h2>
    <div className="lb-columns">
      {skillCategories.map((category) => (
        <div key={category.id} className="lb-panel" style={{ borderLeftColor: category.accent }}>
          <p className="lb-meta">{category.title}</p>
          <ul style={{ marginTop: '0.75rem' }}>
            {category.skills.map((skill) => (
              <Stat key={skill.name} skill={skill} />
            ))}
          </ul>
        </div>
      ))}
    </div>

    <h2 className="lb-section-title" style={{ marginTop: '4rem' }}>
      Idle animations
    </h2>
    <div className="lb-columns">
      {interests.map((interest) => (
        <div key={interest.id} className="lb-panel" style={{ borderLeftColor: 'var(--pv-accent-2)' }}>
          <h3 className="lb-card__title" style={{ fontSize: '1.15rem' }}>
            {interest.title}
          </h3>
          <p className="lb-body" style={{ marginTop: '0.6rem', fontSize: '0.86rem' }}>
            {interest.description}
          </p>
        </div>
      ))}
    </div>
  </div>
);

export default About;
