import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCountUp } from '../../../engine/interactions';
import { useQuality } from '../../../context/PremiumContext';
import { heroStack, profile, roles, stats } from '../../../data';

/**
 * Roles rise and fall on a spring.
 *
 * Fourth mechanism for the same six strings: typed (Cyberpunk), dissolved
 * (Observatory), scrambled (Lobby), and here a vertical spring swap — the
 * motion Apple uses for changing values in place.
 */
const RoleSpring = () => {
  const quality = useQuality();
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState('in');

  useEffect(() => {
    if (quality.reducedMotion) return undefined;
    const speed = quality.animationSpeed || 1;

    const out = setTimeout(() => setPhase('out'), 2800 / speed);
    const swap = setTimeout(() => {
      setIndex((i) => (i + 1) % roles.length);
      setPhase('in');
    }, 3200 / speed);

    return () => {
      clearTimeout(out);
      clearTimeout(swap);
    };
  }, [index, quality.reducedMotion, quality.animationSpeed]);

  return (
    <p
      className="vp-lede"
      style={{ margin: '1.25rem auto 0', height: '1.7em', overflow: 'hidden' }}
    >
      <span
        style={{
          display: 'inline-block',
          opacity: phase === 'in' ? 1 : 0,
          transform: phase === 'in' ? 'translateY(0)' : 'translateY(-100%)',
          transition: 'opacity 0.4s ease, transform 0.5s cubic-bezier(0.32, 1.35, 0.42, 1)',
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
    <div ref={ref} className="vp-glass" style={{ padding: '1.5rem', textAlign: 'center' }}>
      <p
        style={{
          fontFamily: 'var(--pv-font-display)',
          fontSize: 'clamp(1.9rem, 4vw, 2.8rem)',
          fontWeight: 600,
          letterSpacing: '-0.03em',
          lineHeight: 1,
        }}
      >
        {item.decimals ? value.toFixed(item.decimals) : Math.round(value)}
        {item.suffix}
      </p>
      <p className="vp-meta" style={{ marginTop: '0.5rem' }}>
        {item.label}
      </p>
    </div>
  );
};

const Home = () => (
  <>
    <section className="vp-hero">
      <div className="pv-container">
        <p className="vp-eyebrow">{profile.location}</p>

        <h1 className="vp-title" style={{ marginTop: '1rem' }}>
          {profile.firstName}
          <br />
          <em>{profile.lastName}</em>
        </h1>

        <RoleSpring />

        <p className="vp-body" style={{ margin: '1.5rem auto 0' }}>
          {profile.bio}
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            justifyContent: 'center',
            marginTop: '2.5rem',
          }}
        >
          <Link className="vp-btn vp-btn--primary" to="/projects">
            See the work
          </Link>
          <a className="vp-btn" href={profile.resume} target="_blank" rel="noopener noreferrer">
            Résumé
          </a>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem',
            justifyContent: 'center',
            marginTop: '2.5rem',
          }}
        >
          {heroStack.map((tech) => (
            <span key={tech.name} className="vp-pill" title={tech.note}>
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
            gap: '1rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 12rem), 1fr))',
          }}
        >
          {stats.map((item) => (
            <Stat key={item.id} item={item} />
          ))}
        </div>

        <div className="vp-glass" style={{ marginTop: '3rem' }}>
          <p className="vp-eyebrow">Focus</p>
          <p className="vp-body" style={{ marginTop: '1rem' }}>
            {profile.mission}
          </p>
          <div style={{ marginTop: '2rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link className="vp-btn vp-btn--small" to="/about">
              More about me
            </Link>
            <Link className="vp-btn vp-btn--small" to="/contact">
              Get in touch
            </Link>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default Home;
