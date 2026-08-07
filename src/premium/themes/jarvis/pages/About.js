import React from 'react';
import { interests, profile, skillCategories, timeline } from '../../../data';
import Gauge from '../components/Gauge';

const About = () => (
  <div className="jv-page">
    <div className="pv-container">
      <p className="jv-eyebrow">Operator file</p>
      <h1 className="jv-title" style={{ marginTop: '1rem', fontSize: 'clamp(2rem,6vw,4rem)' }}>
        {profile.firstName} <strong>{profile.lastName}</strong>
      </h1>
      <p className="jv-body" style={{ marginTop: '1.25rem' }}>
        {profile.mission}
      </p>

      <h2 className="jv-section-title" style={{ marginTop: '4rem' }}>
        Service log
      </h2>
      <ol className="jv-log">
        {timeline.map((entry) => (
          <li key={entry.id} className="jv-log__row">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0.75rem' }}>
              <span className="jv-mono" style={{ color: 'var(--pv-accent-2)' }}>
                {entry.period}
              </span>
              <strong style={{ fontSize: '1rem', fontWeight: 400, letterSpacing: '0.08em' }}>
                {entry.title}
              </strong>
              <span
                className="jv-mono"
                style={{ marginLeft: 'auto', color: 'var(--pv-accent)', fontSize: '0.82rem' }}
              >
                {entry.metric}
              </span>
            </div>
            <p className="jv-mono">{entry.org}</p>
            <p className="jv-body" style={{ marginTop: '0.5rem', fontSize: '0.84rem' }}>
              {entry.description}
            </p>
            <ul className="jv-tags" style={{ marginTop: '0.6rem' }}>
              {entry.tags.map((tag) => (
                <li key={tag} className="jv-tag">
                  {tag}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <h2 className="jv-section-title" style={{ marginTop: '4rem' }}>
        Capability matrix
      </h2>
      <div className="jv-grid">
        {skillCategories.map((category) => (
          <div key={category.id} className="jv-panel">
            <p className="jv-mono" style={{ color: 'var(--pv-accent)' }}>
              {category.title}
            </p>
            <div className="jv-gauges">
              {category.skills.map((skill) => (
                <Gauge key={skill.name} skill={skill} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <h2 className="jv-section-title" style={{ marginTop: '4rem' }}>
        Off-duty protocols
      </h2>
      <div className="jv-grid">
        {interests.map((interest) => (
          <div key={interest.id} className="jv-panel">
            <h3 className="jv-card__title">{interest.title}</h3>
            <p className="jv-body" style={{ marginTop: '0.7rem', fontSize: '0.84rem' }}>
              {interest.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default About;
