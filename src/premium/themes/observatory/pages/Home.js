import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCountUp } from '../../../engine/interactions';
import { useQuality } from '../../../context/PremiumContext';
import { profile, roles, stats } from '../../../data';

/**
 * Roles cross-fade rather than type.
 *
 * Cyberpunk types character by character because it is a terminal; the
 * observatory dissolves because it is a slow instrument. Same data, opposite
 * motion vocabulary — that contrast is the whole point of the theme system.
 */
const RoleCycler = () => {
  const quality = useQuality();
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (quality.reducedMotion) return undefined;
    const speed = quality.animationSpeed || 1;

    const fadeOut = setTimeout(() => setVisible(false), 2600 / speed);
    const swap = setTimeout(() => {
      setIndex((i) => (i + 1) % roles.length);
      setVisible(true);
    }, 3100 / speed);

    return () => {
      clearTimeout(fadeOut);
      clearTimeout(swap);
    };
  }, [index, quality.reducedMotion, quality.animationSpeed]);

  return (
    <p className="ob-hero__roles">
      <span
        style={{
          display: 'inline-block',
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(-0.4rem)',
          transition: 'opacity 0.5s ease, transform 0.5s ease',
        }}
      >
        {roles[index]}
      </span>
    </p>
  );
};

const Coord = ({ item }) => {
  const [ref, value] = useCountUp(item.value, { decimals: item.decimals || 0 });
  return (
    <div ref={ref}>
      <p className="ob-coord__value">
        {item.decimals ? value.toFixed(item.decimals) : Math.round(value)}
        {item.suffix}
      </p>
      <p className="ob-meta" style={{ marginTop: '0.4rem' }}>
        {item.unit}
      </p>
    </div>
  );
};

const Home = () => (
  <>
    <section className="ob-hero">
      <div className="pv-container">
        <p className="ob-eyebrow">Station log · {profile.location}</p>

        <h1 className="ob-title" style={{ marginTop: '1.5rem' }}>
          {profile.firstName} <em>{profile.lastName}</em>
        </h1>

        <RoleCycler />

        <p className="ob-lede" style={{ margin: '2rem auto 0' }}>
          {profile.bio}
        </p>

        <div className="ob-hero__actions">
          <Link className="ob-btn" to="/projects">
            Survey the worlds
          </Link>
          <a className="ob-btn ob-btn--ghost" href={profile.resume} target="_blank" rel="noopener noreferrer">
            Read the log
          </a>
        </div>

        <div className="ob-coords">
          {stats.map((item) => (
            <Coord key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>

    <section className="pv-section" style={{ textAlign: 'center' }}>
      <div className="pv-container">
        <p className="ob-eyebrow">Observation</p>
        <h2 className="ob-section-title" style={{ margin: '1rem auto 2rem', maxWidth: '18ch' }}>
          What I am looking for
        </h2>
        <p className="ob-body" style={{ margin: '0 auto' }}>
          {profile.mission}
        </p>
        <div style={{ marginTop: '2.5rem' }}>
          <Link className="ob-btn ob-btn--ghost" to="/about">
            About the observer
          </Link>
        </div>
      </div>
    </section>
  </>
);

export default Home;
