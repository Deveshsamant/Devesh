import React from 'react';
import { interests, profile, skillCategories, timeline } from '../../../data';
import { useReveal } from '../../../engine/interactions';
import Window from '../components/Window';

/**
 * Skill meter rendered as ten discrete cells rather than a continuous bar —
 * a system gauge, not a progress indicator. Fills on reveal so the page has
 * something to do as you scroll into it.
 */
const CELLS = 10;

const Skill = ({ skill }) => {
  const [ref, visible] = useReveal();
  const lit = Math.round((skill.level / 100) * CELLS);

  return (
    <li className="cp-skill" ref={ref}>
      <div className="cp-skill__head">
        <span>
          <i className={skill.icon} aria-hidden="true" /> {skill.name}
        </span>
        <span className="cp-skill__pct">{skill.level}%</span>
      </div>
      <div
        className="cp-skill__meter"
        role="meter"
        aria-valuenow={skill.level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={skill.name}
      >
        {Array.from({ length: CELLS }, (_, i) => (
          <span
            key={i}
            className={`cp-skill__cell${visible && i < lit ? ' is-on' : ''}`}
            // Stagger the fill left-to-right; delay is per-cell, not per-skill.
            style={{ transitionDelay: `${i * 45}ms` }}
          />
        ))}
      </div>
    </li>
  );
};

const About = () => (
  <div className="cp-page">
    <div className="pv-container">
      <p className="cp-eyebrow">Operator profile</p>
      <h1 className="cp-title" style={{ margin: '1rem 0 1.5rem', fontSize: 'clamp(2rem,6vw,4rem)' }}>
        <span className="cp-glitch" data-text="Profile">
          Profile
        </span>
      </h1>
      <p className="cp-body" style={{ marginBottom: '3rem' }}>
        {profile.mission}
      </p>

      <div className="cp-grid cp-grid--split">
        <Window title="Service record" id="TIMELINE">
          <ol className="cp-timeline">
            {timeline.map((entry) => (
              <li key={entry.id} className="cp-timeline__item">
                <p className="cp-timeline__period">
                  {entry.period} · {entry.metric}
                </p>
                <h3 className="cp-timeline__title">{entry.title}</h3>
                <p className="cp-timeline__org">{entry.org}</p>
                <p className="cp-body" style={{ marginTop: '0.5rem', fontSize: '0.78rem' }}>
                  {entry.description}
                </p>
                <ul className="cp-project__tech" style={{ marginTop: '0.6rem' }}>
                  {entry.tags.map((tag) => (
                    <li key={tag} className="cp-tag">
                      {tag}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </Window>

        <Window title="Off-duty" id="INTERESTS">
          <ul style={{ display: 'grid', gap: '1.1rem' }}>
            {interests.map((interest) => (
              <li key={interest.id}>
                <h3 className="cp-timeline__title" style={{ marginBottom: '0.35rem' }}>
                  <i className={interest.icon} aria-hidden="true" /> {interest.title}
                </h3>
                <p className="cp-body" style={{ fontSize: '0.78rem' }}>
                  {interest.description}
                </p>
              </li>
            ))}
          </ul>
        </Window>
      </div>

      <h2 className="cp-section-title" style={{ margin: '3.5rem 0 1.5rem' }}>
        Loadout
      </h2>

      <div className="cp-grid cp-grid--cards">
        {skillCategories.map((category) => (
          <Window key={category.id} title={category.title} id={category.id.toUpperCase()}>
            <ul>
              {category.skills.map((skill) => (
                <Skill key={skill.name} skill={skill} />
              ))}
            </ul>
          </Window>
        ))}
      </div>
    </div>
  </div>
);

export default About;
