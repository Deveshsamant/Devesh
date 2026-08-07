import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCountUp } from '../../../engine/interactions';
import { useQuality } from '../../../context/PremiumContext';
import { heroStack, profile, roles, stats } from '../../../data';

/**
 * Roles arrive as inference output.
 *
 * Tenth and final mechanism for the same six strings: a confidence figure
 * climbs while the label resolves, as a classifier settling on a prediction.
 * No other theme pairs the text with a numeric certainty.
 */
const RoleInference = () => {
  const quality = useQuality();
  const [index, setIndex] = useState(0);
  const [confidence, setConfidence] = useState(99);

  useEffect(() => {
    if (quality.reducedMotion) return undefined;
    const speed = quality.animationSpeed || 1;

    let raf = 0;
    const start = performance.now();
    const climb = () => {
      const t = Math.min(1, (performance.now() - start) / (900 / speed));
      // Ease toward a plausible high-confidence value rather than exactly 100.
      setConfidence(Math.round(42 + t * 57));
      if (t < 1) raf = requestAnimationFrame(climb);
    };
    raf = requestAnimationFrame(climb);

    const swap = setTimeout(() => {
      setIndex((i) => (i + 1) % roles.length);
      setConfidence(42);
    }, 3000 / speed);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(swap);
    };
  }, [index, quality.reducedMotion, quality.animationSpeed]);

  return (
    <p
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'baseline',
        gap: '0.75rem',
        marginTop: '1.1rem',
        minHeight: '1.9em',
      }}
    >
      <span
        style={{
          fontSize: 'clamp(0.95rem, 2vw, 1.25rem)',
          fontWeight: 300,
          color: 'var(--pv-accent)',
        }}
      >
        {roles[index]}
      </span>
      <span className="nu-meta">
        confidence {quality.reducedMotion ? 99 : confidence}%
      </span>
    </p>
  );
};

const Stat = ({ item }) => {
  const [ref, value] = useCountUp(item.value, { decimals: item.decimals || 0 });
  return (
    <div ref={ref} className="nu-node">
      <p
        style={{
          fontFamily: 'var(--pv-font-display)',
          fontSize: 'clamp(1.8rem, 4vw, 2.6rem)',
          fontWeight: 700,
          lineHeight: 1,
          color: 'var(--pv-accent)',
        }}
      >
        {item.decimals ? value.toFixed(item.decimals) : Math.round(value)}
        {item.suffix}
      </p>
      <p className="nu-meta" style={{ marginTop: '0.5rem' }}>
        {item.label}
      </p>
    </div>
  );
};

const Home = () => (
  <>
    <section className="nu-hero">
      <div>
        <p className="nu-tag">Model online</p>

        <h1 className="nu-title" style={{ marginTop: '1.25rem' }}>
          {profile.firstName}
          <br />
          <strong>{profile.lastName}</strong>
        </h1>

        <RoleInference />

        <p className="nu-lede" style={{ marginTop: '1.4rem' }}>
          {profile.bio}
        </p>

        <div className="nu-chips" style={{ marginTop: '1.75rem' }}>
          {heroStack.map((tech) => (
            <span key={tech.name} className="nu-chip" title={tech.note}>
              {tech.name}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem', marginTop: '2.25rem' }}>
          <Link className="nu-btn" to="/projects">
            Query memory
          </Link>
          <a className="nu-btn nu-btn--ghost" href={profile.resume} target="_blank" rel="noopener noreferrer">
            Model card
          </a>
        </div>
      </div>
    </section>

    <section className="nu-page" style={{ paddingTop: 0 }}>
      <h2 className="nu-section-title">Parameters</h2>
      <div
        style={{
          display: 'grid',
          gap: '1.25rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 12rem), 1fr))',
          marginTop: '2rem',
        }}
      >
        {stats.map((item) => (
          <Stat key={item.id} item={item} />
        ))}
      </div>

      <div className="nu-node" style={{ marginTop: '2rem' }}>
        <p className="nu-tag">Objective function</p>
        <p className="nu-body" style={{ marginTop: '1.1rem' }}>
          {profile.mission}
        </p>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1.75rem' }}>
          <Link className="nu-btn nu-btn--small" to="/about">
            Inspect identity
          </Link>
          <Link className="nu-btn nu-btn--small nu-btn--ghost" to="/contact">
            Send input
          </Link>
        </div>
      </div>
    </section>
  </>
);

export default Home;
