import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCountUp } from '../../../engine/interactions';
import { useQuality } from '../../../context/PremiumContext';
import { profile, roles, stats } from '../../../data';

/**
 * Titles are announced, not typed.
 *
 * The role swaps with a wax-seal stamp: it drops in, overshoots and settles.
 * Sixth mechanism for the same six strings.
 */
const RoleHerald = () => {
  const quality = useQuality();
  const [index, setIndex] = useState(0);
  const [stamped, setStamped] = useState(true);

  useEffect(() => {
    if (quality.reducedMotion) return undefined;
    const speed = quality.animationSpeed || 1;

    const lift = setTimeout(() => setStamped(false), 2700 / speed);
    const swap = setTimeout(() => {
      setIndex((i) => (i + 1) % roles.length);
      setStamped(true);
    }, 3050 / speed);

    return () => {
      clearTimeout(lift);
      clearTimeout(swap);
    };
  }, [index, quality.reducedMotion, quality.animationSpeed]);

  return (
    <p
      style={{
        marginTop: '1.1rem',
        fontFamily: 'var(--pv-font-display)',
        fontSize: 'clamp(1rem, 2.2vw, 1.45rem)',
        fontStyle: 'italic',
        color: 'var(--pv-accent)',
        minHeight: '1.7em',
      }}
    >
      <span
        style={{
          display: 'inline-block',
          opacity: stamped ? 1 : 0,
          transform: stamped ? 'scale(1) rotate(-1deg)' : 'scale(1.5) rotate(4deg)',
          transition: 'opacity 0.3s ease, transform 0.42s cubic-bezier(0.2, 1.5, 0.4, 1)',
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
    <div ref={ref} className="rl-scroll" style={{ textAlign: 'center', padding: '1.15rem' }}>
      <p
        style={{
          fontFamily: 'var(--pv-font-display)',
          fontSize: 'clamp(1.7rem, 3.6vw, 2.5rem)',
          lineHeight: 1,
          color: 'var(--pv-accent-2)',
        }}
      >
        {item.decimals ? value.toFixed(item.decimals) : Math.round(value)}
        {item.suffix}
      </p>
      <p className="rl-meta" style={{ marginTop: '0.45rem' }}>
        {item.label}
      </p>
    </div>
  );
};

const Home = () => (
  <>
    <section className="rl-hero">
      <div>
        <p className="rl-eyebrow">A chronicle in seven builds</p>

        <h1 className="rl-title" style={{ marginTop: '1.2rem' }}>
          {profile.firstName} <em>{profile.lastName}</em>
        </h1>

        <RoleHerald />

        <p className="rl-lede" style={{ marginTop: '1.4rem' }}>
          {profile.bio}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem', marginTop: '2.2rem' }}>
          <Link className="rl-btn rl-btn--gold" to="/projects">
            Open the treasure vault
          </Link>
          <a className="rl-btn" href={profile.resume} target="_blank" rel="noopener noreferrer">
            Read the scroll
          </a>
        </div>
      </div>
    </section>

    <section className="rl-page" style={{ paddingTop: 0 }}>
      <h2 className="rl-section-title">The hero&rsquo;s tally</h2>
      <div
        style={{
          display: 'grid',
          gap: '1rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))',
          marginTop: '1.75rem',
        }}
      >
        {stats.map((item) => (
          <Stat key={item.id} item={item} />
        ))}
      </div>

      <div className="rl-scroll" style={{ marginTop: '2rem' }}>
        <p className="rl-eyebrow">The oath</p>
        <p className="rl-body" style={{ marginTop: '1rem' }}>
          {profile.mission}
        </p>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1.75rem' }}>
          <Link className="rl-btn rl-btn--small" to="/about">
            Meet the hero
          </Link>
          <Link className="rl-btn rl-btn--small rl-btn--gold" to="/contact">
            Send a raven
          </Link>
        </div>
      </div>
    </section>
  </>
);

export default Home;
