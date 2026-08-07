import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCountUp } from '../../../engine/interactions';
import { useQuality } from '../../../context/PremiumContext';
import { heroStack, profile, roles, stats } from '../../../data';

/**
 * Roles print like a command echoing its result.
 *
 * Seventh mechanism for the same six strings: the line is retyped character by
 * character with a hard block caret, in steps rather than eased — a teletype,
 * not an animation.
 */
const RolePrinter = () => {
  const quality = useQuality();
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(roles[0].length);

  useEffect(() => {
    if (quality.reducedMotion) return undefined;
    const speed = quality.animationSpeed || 1;
    const current = roles[index];

    if (shown < current.length) {
      const t = setTimeout(() => setShown((n) => n + 1), 55 / speed);
      return () => clearTimeout(t);
    }

    const hold = setTimeout(() => {
      setIndex((i) => (i + 1) % roles.length);
      setShown(0);
    }, 1900 / speed);
    return () => clearTimeout(hold);
  }, [shown, index, quality.reducedMotion, quality.animationSpeed]);

  const text = quality.reducedMotion ? roles[0] : roles[index].slice(0, shown);

  return (
    <p style={{ marginTop: '0.9rem', fontSize: 'clamp(0.85rem, 2vw, 1.1rem)' }}>
      <span style={{ color: 'var(--pv-accent)' }}>ROLE=</span>
      <span style={{ color: 'var(--pv-accent-2)' }}>&quot;{text}&quot;</span>
      {!quality.reducedMotion && <span className="mx-caret" />}
    </p>
  );
};

const Stat = ({ item }) => {
  const [ref, value] = useCountUp(item.value, { decimals: item.decimals || 0 });
  return (
    <div ref={ref} className="mx-out">
      <p style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--pv-accent)' }}>
        {item.decimals ? value.toFixed(item.decimals) : Math.round(value)}
        {item.suffix}
      </p>
      <p className="mx-dim" style={{ marginTop: '0.3rem' }}>
        {item.label}
      </p>
    </div>
  );
};

const Home = () => (
  <>
    <section className="mx-hero">
      <div className="pv-container">
        <p className="mx-prompt">
          <span>whoami --verbose</span>
        </p>

        <h1 className="mx-title" style={{ marginTop: '1rem' }}>
          {profile.firstName} <em>{profile.lastName}</em>
        </h1>

        <RolePrinter />

        <p className="mx-body" style={{ marginTop: '1.4rem' }}>
          {profile.bio}
        </p>

        <p className="mx-dim" style={{ marginTop: '1.5rem' }}>
          STACK: {heroStack.map((t) => t.name).join(' · ')}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '2rem' }}>
          <Link className="mx-btn" to="/projects">
            ls builds
          </Link>
          <a className="mx-btn" href={profile.resume} target="_blank" rel="noopener noreferrer">
            cat resume.pdf
          </a>
        </div>
      </div>
    </section>

    <section className="mx-page" style={{ paddingTop: 0 }}>
      <div className="pv-container">
        <h2 className="mx-section-title">stat</h2>
        <div
          style={{
            display: 'grid',
            gap: '1rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))',
            marginTop: '1.5rem',
          }}
        >
          {stats.map((item) => (
            <Stat key={item.id} item={item} />
          ))}
        </div>

        <h2 className="mx-section-title" style={{ marginTop: '3rem' }}>
          cat mission.txt
        </h2>
        <p className="mx-body" style={{ marginTop: '1.25rem' }}>
          {profile.mission}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '1.75rem' }}>
          <Link className="mx-btn" to="/about">
            whoami
          </Link>
          <Link className="mx-btn" to="/contact">
            connect
          </Link>
        </div>
      </div>
    </section>
  </>
);

export default Home;
