import React from 'react';
import { interests, profile, skillCategories, timeline } from '../../../data';
import { useReveal } from '../../../engine/interactions';

/**
 * Skills as a skill tree: nodes on a spine, each with rank pips.
 *
 * Sixth presentation of the same numbers — system cells, stellar magnitude,
 * weapon bars, capsule meters, arc gauges, and now unlockable ranks.
 */
const PIPS = 5;

const Node = ({ skill }) => {
  const [ref, visible] = useReveal();
  const ranks = Math.round((skill.level / 100) * PIPS);

  return (
    <li className={`rl-node${visible ? ' is-unlocked' : ''}`} ref={ref}>
      <div className="rl-node__head">
        <span>{skill.name}</span>
        <span className="rl-node__rank">
          Rank {ranks}/{PIPS}
        </span>
      </div>
      <div
        className="rl-node__pips"
        role="meter"
        aria-valuenow={skill.level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={skill.name}
      >
        {Array.from({ length: PIPS }, (_, i) => (
          <span
            key={i}
            className={`rl-node__pip${visible && i < ranks ? ' is-on' : ''}`}
            style={{ transitionDelay: `${i * 90}ms` }}
          />
        ))}
      </div>
    </li>
  );
};

const About = () => (
  <div className="rl-page">
    <p className="rl-eyebrow">The hero</p>
    <h1 className="rl-title" style={{ margin: '1.2rem 0', fontSize: 'clamp(2.2rem,6vw,4.2rem)' }}>
      {profile.firstName} <em>{profile.lastName}</em>
    </h1>
    <p className="rl-lede">{profile.mission}</p>

    <h2 className="rl-section-title" style={{ marginTop: '3.5rem' }}>
      The chronicle
    </h2>
    <ol className="rl-chronicle">
      {timeline.map((entry) => (
        <li key={entry.id} className="rl-scroll">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0.75rem' }}>
            <span className="rl-meta">{entry.period}</span>
            <h3 className="rl-chest__title">{entry.title}</h3>
            <span
              style={{
                marginLeft: 'auto',
                fontFamily: 'var(--pv-font-display)',
                fontSize: '1.15rem',
                color: 'var(--pv-accent-2)',
              }}
            >
              {entry.metric}
            </span>
          </div>
          <p className="rl-meta" style={{ marginTop: '0.25rem' }}>
            {entry.org}
          </p>
          <p className="rl-body" style={{ marginTop: '0.7rem', fontSize: '0.88rem' }}>
            {entry.description}
          </p>
          <ul className="rl-loot" style={{ marginTop: '0.8rem' }}>
            {entry.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>

    <h2 className="rl-section-title" style={{ marginTop: '3.5rem' }}>
      Skill tree
    </h2>
    <div className="rl-grid">
      {skillCategories.map((category) => (
        <div key={category.id} className="rl-scroll">
          <p className="rl-eyebrow" style={{ color: 'var(--pv-accent-2)' }}>
            {category.title}
          </p>
          <ul className="rl-tree">
            {category.skills.map((skill) => (
              <Node key={skill.name} skill={skill} />
            ))}
          </ul>
        </div>
      ))}
    </div>

    <h2 className="rl-section-title" style={{ marginTop: '3.5rem' }}>
      Between quests
    </h2>
    <div className="rl-grid">
      {interests.map((interest) => (
        <div key={interest.id} className="rl-scroll">
          <h3 className="rl-chest__title">{interest.title}</h3>
          <p className="rl-body" style={{ marginTop: '0.6rem', fontSize: '0.88rem' }}>
            {interest.description}
          </p>
        </div>
      ))}
    </div>
  </div>
);

export default About;
