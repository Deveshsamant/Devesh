import React from 'react';
import { interests, profile, skillCategories, timeline } from '../../../data';
import { useReveal } from '../../../engine/interactions';

/**
 * Skills as stellar magnitude.
 *
 * Five dots, lit in proportion to proficiency. The Cyberpunk theme shows the
 * same numbers as a ten-cell system gauge; here they are the brightness of a
 * star, which is why the scale is coarser and the label is a magnitude rather
 * than a percentage.
 */
const STARS = 5;

const Skill = ({ skill }) => {
  const [ref, visible] = useReveal();
  const lit = Math.round((skill.level / 100) * STARS);

  return (
    <li className="ob-skill" ref={ref}>
      <div className="ob-skill__head">
        <span>{skill.name}</span>
        <span className="ob-skill__mag">{skill.level}</span>
      </div>
      <div
        className="ob-skill__stars"
        role="meter"
        aria-valuenow={skill.level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={skill.name}
      >
        {Array.from({ length: STARS }, (_, i) => (
          <span
            key={i}
            className={`ob-skill__star${visible && i < lit ? ' is-lit' : ''}`}
            style={{ transitionDelay: `${i * 90}ms` }}
          />
        ))}
      </div>
    </li>
  );
};

const About = () => (
  <div className="ob-page">
    <div className="pv-container">
      <p className="ob-eyebrow">The observer</p>
      <h1 className="ob-title" style={{ margin: '1.25rem auto 1.5rem', fontSize: 'clamp(2.4rem,7vw,5rem)' }}>
        {profile.firstName} <em>{profile.lastName}</em>
      </h1>
      <p className="ob-lede" style={{ margin: '0 auto' }}>
        {profile.mission}
      </p>

      <section style={{ marginTop: '5rem', textAlign: 'left' }}>
        <h2 className="ob-section-title" style={{ textAlign: 'center' }}>
          Trajectory
        </h2>
        <ol className="ob-orbits">
          {timeline.map((entry) => (
            <li key={entry.id} className="ob-orbit">
              <p className="ob-meta">
                {entry.period} · {entry.metric}
              </p>
              <h3 className="ob-planet__name" style={{ marginTop: '0.4rem' }}>
                {entry.title}
              </h3>
              <p className="ob-meta" style={{ marginTop: '0.25rem', letterSpacing: '0.1em' }}>
                {entry.org}
              </p>
              <p className="ob-body" style={{ marginTop: '0.75rem' }}>
                {entry.description}
              </p>
              <ul className="ob-planet__tags" style={{ justifyContent: 'flex-start' }}>
                {entry.tags.map((tag) => (
                  <li key={tag} className="ob-tag">
                    {tag}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section style={{ marginTop: '6rem' }}>
        <h2 className="ob-section-title">Instruments</h2>
        <div className="ob-constellation">
          {skillCategories.map((category) => (
            <div key={category.id} className="ob-panel">
              <p className="ob-meta">{category.title}</p>
              <ul style={{ marginTop: '0.75rem' }}>
                {category.skills.map((skill) => (
                  <Skill key={skill.name} skill={skill} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginTop: '6rem' }}>
        <h2 className="ob-section-title">Beyond the eyepiece</h2>
        <div className="ob-constellation">
          {interests.map((interest) => (
            <div key={interest.id} className="ob-panel">
              <h3 className="ob-planet__name">{interest.title}</h3>
              <p className="ob-body" style={{ marginTop: '0.6rem', fontSize: '0.88rem' }}>
                {interest.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  </div>
);

export default About;
