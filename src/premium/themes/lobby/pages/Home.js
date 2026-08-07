import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCountUp } from '../../../engine/interactions';
import { useQuality } from '../../../context/PremiumContext';
import { profile, roles, stats } from '../../../data';

/**
 * Roles cycle with a scramble.
 *
 * Cyberpunk types, the Observatory dissolves, the lobby scrambles — three
 * different mechanisms for the same six strings, because the motion vocabulary
 * is a large part of what makes each theme feel like a separate site.
 */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*/';

const RoleScrambler = () => {
  const quality = useQuality();
  const [index, setIndex] = useState(0);
  const [text, setText] = useState(roles[0].toUpperCase());

  useEffect(() => {
    if (quality.reducedMotion) return undefined;
    const speed = quality.animationSpeed || 1;

    // Both handles live out here so the effect's own cleanup can cancel
    // whichever is in flight. A cleanup returned from inside setTimeout would
    // simply be discarded, leaking the animation frame loop on unmount.
    let raf = 0;

    const hold = setTimeout(() => {
      const next = roles[(index + 1) % roles.length].toUpperCase();
      const from = roles[index].toUpperCase();
      const length = Math.max(from.length, next.length);
      let frame = 0;

      const scramble = () => {
        // Each character locks in sequentially; anything not yet locked shows a
        // random glyph. Three frames per character is the sweet spot — fewer
        // reads as a flicker, more as a stall.
        const revealed = Math.floor(frame / 3);
        let output = '';
        for (let i = 0; i < length; i += 1) {
          if (i < revealed) {
            output += next[i] || '';
          } else if (next[i] || from[i]) {
            output += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
        }
        setText(output);
        frame += 1;

        if (revealed <= length) {
          raf = requestAnimationFrame(scramble);
        } else {
          setText(next);
          setIndex((i) => (i + 1) % roles.length);
        }
      };

      raf = requestAnimationFrame(scramble);
    }, 2400 / speed);

    return () => {
      clearTimeout(hold);
      cancelAnimationFrame(raf);
    };
  }, [index, quality.reducedMotion, quality.animationSpeed]);

  return (
    <p
      style={{
        marginTop: '1rem',
        fontSize: 'clamp(0.85rem, 1.6vw, 1.1rem)',
        fontWeight: 700,
        letterSpacing: '0.24em',
        color: 'var(--pv-accent-2)',
        minHeight: '1.5em',
      }}
    >
      {quality.reducedMotion ? roles[0].toUpperCase() : text}
    </p>
  );
};

const Stat = ({ item }) => {
  const [ref, value] = useCountUp(item.value, { decimals: item.decimals || 0 });
  return (
    <div ref={ref}>
      <p
        style={{
          fontFamily: 'var(--pv-font-display)',
          fontSize: 'clamp(2rem, 4.5vw, 3.2rem)',
          lineHeight: 1,
          color: 'var(--pv-accent)',
        }}
      >
        {item.decimals ? value.toFixed(item.decimals) : Math.round(value)}
        {item.suffix}
      </p>
      <p className="lb-meta" style={{ marginTop: '0.35rem' }}>
        {item.unit}
      </p>
    </div>
  );
};

const Home = () => (
  <>
    <section className="lb-hero">
      <div style={{ paddingRight: 'var(--pv-gutter)' }}>
        <span className="lb-eyebrow">
          <span>Player ready</span>
        </span>

        <h1 className="lb-title" style={{ marginTop: '1.25rem' }}>
          {profile.firstName}
          <br />
          <em>{profile.lastName}</em>
        </h1>

        <RoleScrambler />

        <p className="lb-body" style={{ marginTop: '1.5rem' }}>
          {profile.bio}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '2rem' }}>
          <Link className="lb-btn lb-btn--primary" to="/projects">
            <span>
              <i className="fas fa-play" aria-hidden="true" /> View loadout
            </span>
          </Link>
          <a className="lb-btn" href={profile.resume} target="_blank" rel="noopener noreferrer">
            <span>
              <i className="fas fa-file-lines" aria-hidden="true" /> Player card
            </span>
          </a>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'clamp(1.5rem, 4vw, 3.5rem)',
            marginTop: '3.5rem',
            paddingTop: '2rem',
            borderTop: '1px solid var(--pv-border)',
          }}
        >
          {stats.map((item) => (
            <Stat key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>

    <section className="lb-page" style={{ paddingTop: 0 }}>
      <h2 className="lb-section-title">Briefing</h2>
      <div className="lb-columns">
        <div className="lb-panel">
          <p className="lb-meta">Objective</p>
          <p className="lb-body" style={{ marginTop: '0.75rem' }}>
            {profile.mission}
          </p>
          <div style={{ marginTop: '1.5rem' }}>
            <Link className="lb-btn lb-btn--small" to="/about">
              <span>Operator file</span>
            </Link>
          </div>
        </div>

        <div className="lb-panel" style={{ borderLeftColor: 'var(--pv-accent-2)' }}>
          <p className="lb-meta">Recruiting</p>
          <p className="lb-body" style={{ marginTop: '0.75rem' }}>
            Open to collaboration, contract work, and problems that need someone stubborn
            enough to finish them. Response measured in hours.
          </p>
          <div style={{ marginTop: '1.5rem' }}>
            <Link className="lb-btn lb-btn--small" to="/contact">
              <span>Squad up</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default Home;
