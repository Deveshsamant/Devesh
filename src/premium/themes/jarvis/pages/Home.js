import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCountUp } from '../../../engine/interactions';
import { useQuality } from '../../../context/PremiumContext';
import { heroStack, profile, roles, stats } from '../../../data';

/**
 * Roles arrive as an "identified" readout — the label wipes in from a mask,
 * the way a HUD resolves a target designation. Fifth mechanism for the same
 * six strings.
 */
const RoleReadout = () => {
  const quality = useQuality();
  const [index, setIndex] = useState(0);
  const [wiping, setWiping] = useState(false);

  useEffect(() => {
    if (quality.reducedMotion) return undefined;
    const speed = quality.animationSpeed || 1;

    const out = setTimeout(() => setWiping(true), 2500 / speed);
    const swap = setTimeout(() => {
      setIndex((i) => (i + 1) % roles.length);
      setWiping(false);
    }, 2900 / speed);

    return () => {
      clearTimeout(out);
      clearTimeout(swap);
    };
  }, [index, quality.reducedMotion, quality.animationSpeed]);

  return (
    <p
      className="jv-mono"
      style={{
        marginTop: '1.25rem',
        fontSize: '0.85rem',
        letterSpacing: '0.3em',
        color: 'var(--pv-accent-2)',
        minHeight: '1.6em',
      }}
    >
      <span
        style={{
          display: 'inline-block',
          clipPath: wiping ? 'inset(0 100% 0 0)' : 'inset(0 0 0 0)',
          transition: 'clip-path 0.4s cubic-bezier(0.7, 0, 0.3, 1)',
        }}
      >
        {roles[index]}
      </span>
    </p>
  );
};

const Readout = ({ item }) => {
  const [ref, value] = useCountUp(item.value, { decimals: item.decimals || 0 });
  return (
    <div ref={ref} className="jv-panel" style={{ padding: '1.1rem 1.25rem' }}>
      <p
        style={{
          fontFamily: 'var(--pv-font-mono)',
          fontSize: 'clamp(1.6rem, 3.4vw, 2.3rem)',
          fontWeight: 600,
          lineHeight: 1,
          color: 'var(--pv-accent)',
          textShadow: 'var(--jv-glow)',
        }}
      >
        {item.decimals ? value.toFixed(item.decimals) : Math.round(value)}
        {item.suffix}
      </p>
      <p className="jv-mono" style={{ marginTop: '0.5rem' }}>
        {item.label}
      </p>
    </div>
  );
};

const Home = () => (
  <>
    <section className="jv-hero">
      <div className="pv-container">
        <p className="jv-eyebrow">Interface online</p>

        <h1 className="jv-title" style={{ marginTop: '1.25rem' }}>
          {profile.firstName}
          <br />
          <strong>{profile.lastName}</strong>
        </h1>

        <RoleReadout />

        <p className="jv-body" style={{ marginTop: '1.5rem' }}>
          {profile.bio}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '2rem' }}>
          {heroStack.map((tech) => (
            <span key={tech.name} className="jv-tag" title={tech.note}>
              <i className={tech.icon} aria-hidden="true" /> {tech.name}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '2.25rem' }}>
          <Link className="jv-btn" to="/projects">
            Scan systems
          </Link>
          <a className="jv-btn jv-btn--gold" href={profile.resume} target="_blank" rel="noopener noreferrer">
            Personnel file
          </a>
        </div>
      </div>
    </section>

    <section className="pv-section" style={{ paddingRight: 'clamp(1rem, 14vw, 12rem)' }}>
      <div className="pv-container">
        <h2 className="jv-section-title">Diagnostics</h2>
        <div
          style={{
            display: 'grid',
            gap: '1rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))',
            marginTop: '1.75rem',
          }}
        >
          {stats.map((item) => (
            <Readout key={item.id} item={item} />
          ))}
        </div>

        <div className="jv-panel" style={{ marginTop: '2rem' }}>
          <p className="jv-eyebrow">Directive</p>
          <p className="jv-body" style={{ marginTop: '1rem' }}>
            {profile.mission}
          </p>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1.75rem' }}>
            <Link className="jv-btn jv-btn--small" to="/about">
              Operator file
            </Link>
            <Link className="jv-btn jv-btn--small jv-btn--gold" to="/contact">
              Open comms
            </Link>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default Home;
