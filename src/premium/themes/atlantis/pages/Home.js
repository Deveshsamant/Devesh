import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCountUp } from '../../../engine/interactions';
import { useQuality } from '../../../context/PremiumContext';
import { heroStack, profile, roles, stats } from '../../../data';

/**
 * Roles surface like a bubble breaking: they rise, wobble and pop.
 *
 * Eighth mechanism for the same six strings — every theme announces the same
 * data with a different motion verb.
 */
const RoleSurfacer = () => {
  const quality = useQuality();
  const [index, setIndex] = useState(0);
  const [state, setState] = useState('in');

  useEffect(() => {
    if (quality.reducedMotion) return undefined;
    const speed = quality.animationSpeed || 1;

    const pop = setTimeout(() => setState('out'), 2700 / speed);
    const next = setTimeout(() => {
      setIndex((i) => (i + 1) % roles.length);
      setState('in');
    }, 3100 / speed);

    return () => {
      clearTimeout(pop);
      clearTimeout(next);
    };
  }, [index, quality.reducedMotion, quality.animationSpeed]);

  return (
    <p className="at-lede" style={{ margin: '1.25rem auto 0', height: '1.9em' }}>
      <span
        style={{
          display: 'inline-block',
          color: 'var(--pv-accent)',
          opacity: state === 'in' ? 1 : 0,
          transform: state === 'in' ? 'translateY(0) scale(1)' : 'translateY(-1.2rem) scale(1.25)',
          transition: 'opacity 0.4s ease, transform 0.55s cubic-bezier(0.34, 1.4, 0.5, 1)',
        }}
      >
        {roles[index]}
      </span>
    </p>
  );
};

const Stat = ({ item }) => {
  const [ref, value] = useCountUp(item.value, { decimals: item.decimals || 0 });
  return (
    <div ref={ref} className="at-bubble" style={{ textAlign: 'center' }}>
      <p
        style={{
          fontFamily: 'var(--pv-font-display)',
          fontSize: 'clamp(1.8rem, 4vw, 2.7rem)',
          fontWeight: 700,
          lineHeight: 1,
          color: 'var(--pv-accent)',
        }}
      >
        {item.decimals ? value.toFixed(item.decimals) : Math.round(value)}
        {item.suffix}
      </p>
      <p className="at-meta" style={{ marginTop: '0.5rem' }}>
        {item.label}
      </p>
    </div>
  );
};

const Home = () => (
  <>
    <section className="at-hero">
      <div className="pv-container">
        <p className="at-eyebrow">{profile.location}</p>

        <h1 className="at-title" style={{ marginTop: '1.25rem' }}>
          {profile.firstName}
          <br />
          <strong>{profile.lastName}</strong>
        </h1>

        <RoleSurfacer />

        <p className="at-body" style={{ margin: '1.25rem auto 0' }}>
          {profile.bio}
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            justifyContent: 'center',
            marginTop: '2.25rem',
          }}
        >
          <Link className="at-btn" to="/projects">
            Explore the reef
          </Link>
          <a className="at-btn at-btn--ghost" href={profile.resume} target="_blank" rel="noopener noreferrer">
            Surface log
          </a>
        </div>

        <div className="at-tags" style={{ marginTop: '2.25rem' }}>
          {heroStack.map((tech) => (
            <span key={tech.name} className="at-tag" title={tech.note}>
              <i className={tech.icon} aria-hidden="true" /> {tech.name}
            </span>
          ))}
        </div>
      </div>
    </section>

    <section className="pv-section">
      <div className="pv-container">
        <div
          style={{
            display: 'grid',
            gap: '1.75rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 12rem), 1fr))',
          }}
        >
          {stats.map((item) => (
            <Stat key={item.id} item={item} />
          ))}
        </div>

        <div className="at-bubble at-bubble--soft" style={{ marginTop: '3rem' }}>
          <p className="at-eyebrow">The dive plan</p>
          <p className="at-body" style={{ marginTop: '1.1rem' }}>
            {profile.mission}
          </p>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1.75rem' }}>
            <Link className="at-btn at-btn--small" to="/about">
              About the diver
            </Link>
            <Link className="at-btn at-btn--small at-btn--ghost" to="/contact">
              Send a signal
            </Link>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default Home;
