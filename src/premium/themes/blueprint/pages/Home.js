import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCountUp } from '../../../engine/interactions';
import { useQuality } from '../../../context/PremiumContext';
import { heroStack, profile, roles, stats } from '../../../data';

/**
 * Roles are annotated, not animated.
 *
 * Ninth mechanism: the label is struck through and re-issued, the way a
 * revision replaces text on a drawing. It is the only one that shows the
 * previous value being superseded.
 */
const RoleRevision = () => {
  const quality = useQuality();
  const [index, setIndex] = useState(0);
  const [striking, setStriking] = useState(false);

  useEffect(() => {
    if (quality.reducedMotion) return undefined;
    const speed = quality.animationSpeed || 1;

    const strike = setTimeout(() => setStriking(true), 2400 / speed);
    const swap = setTimeout(() => {
      setIndex((i) => (i + 1) % roles.length);
      setStriking(false);
    }, 2950 / speed);

    return () => {
      clearTimeout(strike);
      clearTimeout(swap);
    };
  }, [index, quality.reducedMotion, quality.animationSpeed]);

  return (
    <p
      style={{
        marginTop: '1rem',
        fontFamily: 'var(--pv-font-mono)',
        fontSize: 'clamp(0.78rem, 1.7vw, 1rem)',
        letterSpacing: '0.2em',
        textTransform: 'uppercase',
        color: 'var(--pv-accent-2)',
        minHeight: '1.7em',
      }}
    >
      <span
        style={{
          display: 'inline-block',
          position: 'relative',
          opacity: striking ? 0.45 : 1,
          transition: 'opacity 0.4s ease',
        }}
      >
        {roles[index]}
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '50%',
            left: 0,
            height: '1px',
            width: striking ? '100%' : '0%',
            background: 'currentColor',
            transition: 'width 0.5s cubic-bezier(0.5, 0, 0.2, 1)',
          }}
        />
      </span>
    </p>
  );
};

// `sheet` rather than `ref` — React reserves `ref`, and passing one to a
// function component would be swallowed rather than arriving as a prop.
const Stat = ({ item, sheet }) => {
  const [ref, value] = useCountUp(item.value, { decimals: item.decimals || 0 });
  return (
    <div className="bp-sheet">
      <div className="bp-sheet__body" ref={ref}>
        <p
          style={{
            fontFamily: 'var(--pv-font-display)',
            fontSize: 'clamp(1.7rem, 3.6vw, 2.5rem)',
            fontWeight: 700,
            lineHeight: 1,
            color: 'var(--pv-accent)',
          }}
        >
          {item.decimals ? value.toFixed(item.decimals) : Math.round(value)}
          {item.suffix}
        </p>
        <p className="bp-dim" style={{ marginTop: '0.45rem' }}>
          {item.label}
        </p>
      </div>
      <div className="bp-sheet__block">
        <strong>{sheet}</strong>
        <span>Scale 1:1</span>
      </div>
    </div>
  );
};

const Home = () => (
  <>
    <section className="bp-hero">
      <div className="pv-container">
        <p className="bp-label">Sheet A-000 · General arrangement</p>

        <h1 className="bp-title" style={{ marginTop: '1.25rem' }}>
          {profile.firstName}
          <br />
          <em>{profile.lastName}</em>
        </h1>

        <RoleRevision />

        <p className="bp-body" style={{ marginTop: '1.4rem' }}>
          {profile.bio}
        </p>

        <p className="bp-dim" style={{ marginTop: '1.5rem' }}>
          Materials · {heroStack.map((t) => t.name).join(' / ')}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '2rem' }}>
          <Link className="bp-btn" to="/projects">
            View elevations
          </Link>
          <a className="bp-btn bp-btn--rev" href={profile.resume} target="_blank" rel="noopener noreferrer">
            Specification PDF
          </a>
        </div>
      </div>
    </section>

    <section className="bp-page" style={{ paddingTop: 0 }}>
      <div className="pv-container">
        <h2 className="bp-section-title">Key quantities</h2>
        <div
          style={{
            display: 'grid',
            gap: '1.25rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 12rem), 1fr))',
            marginTop: '2rem',
          }}
        >
          {stats.map((item, i) => (
            <Stat key={item.id} item={item} sheet={`Q-${String(i + 1).padStart(3, '0')}`} />
          ))}
        </div>

        <h2 className="bp-section-title" style={{ marginTop: '3.5rem' }}>
          Design intent
        </h2>
        <div className="bp-sheet" style={{ marginTop: '2rem' }}>
          <div className="bp-sheet__body">
            <p className="bp-body">{profile.mission}</p>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1.75rem' }}>
              <Link className="bp-btn bp-btn--small" to="/about">
                Full specification
              </Link>
              <Link className="bp-btn bp-btn--small bp-btn--rev" to="/contact">
                Raise a query
              </Link>
            </div>
          </div>
          <div className="bp-sheet__block">
            <strong>A-000</strong>
            <span>Design intent</span>
            <span>Rev A</span>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default Home;
