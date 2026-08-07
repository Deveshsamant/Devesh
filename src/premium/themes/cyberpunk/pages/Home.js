import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCountUp, useMagnetic } from '../../../engine/interactions';
import { useQuality } from '../../../context/PremiumContext';
import { heroStack, profile, roles, stats } from '../../../data';
import Window from '../components/Window';

/**
 * Terminal-style role cycler.
 *
 * Types and deletes with a single timeout chain rather than an interval, so the
 * per-character delay can differ between typing and deleting without the timer
 * drifting. Skipped entirely under reduced motion — the role is simply shown.
 */
const RoleTyper = () => {
  const quality = useQuality();
  const [index, setIndex] = useState(0);
  const [text, setText] = useState(roles[0]);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (quality.reducedMotion) return undefined;

    const current = roles[index];
    const speed = quality.animationSpeed || 1;

    if (!deleting && text === current) {
      const hold = setTimeout(() => setDeleting(true), 1800 / speed);
      return () => clearTimeout(hold);
    }

    if (deleting && text === '') {
      setDeleting(false);
      setIndex((i) => (i + 1) % roles.length);
      return undefined;
    }

    const delay = (deleting ? 45 : 90) / speed;
    const timer = setTimeout(() => {
      setText((prev) =>
        deleting ? current.slice(0, prev.length - 1) : current.slice(0, prev.length + 1)
      );
    }, delay);

    return () => clearTimeout(timer);
  }, [text, deleting, index, quality.reducedMotion, quality.animationSpeed]);

  return (
    <p className="cp-hero__roles">
      <span aria-live="off">{quality.reducedMotion ? roles[0] : text}</span>
      {!quality.reducedMotion && <span className="cp-hero__caret" aria-hidden="true" />}
    </p>
  );
};

const Vital = ({ item }) => {
  const [ref, value] = useCountUp(item.value, { decimals: item.decimals || 0 });
  return (
    <div className="cp-vital" ref={ref}>
      <span className="cp-vital__label">{item.label}</span>
      <span className="cp-vital__value">
        {item.decimals ? value.toFixed(item.decimals) : Math.round(value)}
        {item.suffix}
      </span>
    </div>
  );
};

const Home = () => {
  const resumeRef = useMagnetic({ strength: 0.3 });

  return (
    <>
      <section className="cp-hero">
        <div className="pv-container cp-hero__inner">
          <div>
            <p className="cp-eyebrow">Command center online</p>

            <h1 className="cp-title" style={{ marginTop: '1rem' }}>
              <span className="cp-glitch" data-text={profile.firstName}>
                {profile.firstName}
              </span>
              <br />
              <em>{profile.lastName}</em>
            </h1>

            <RoleTyper />

            <p className="cp-body" style={{ marginTop: '1.5rem' }}>
              {profile.bio}
            </p>

            <div className="cp-hero__stack">
              {heroStack.map((tech) => (
                <span key={tech.name} className="cp-chip" title={tech.note}>
                  <i className={tech.icon} aria-hidden="true" />
                  {tech.name}
                </span>
              ))}
            </div>

            <div className="cp-hero__actions">
              <a
                ref={resumeRef}
                className="cp-btn"
                href={profile.resume}
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="fas fa-download" aria-hidden="true" />
                Download dossier
              </a>
              <Link className="cp-btn cp-btn--magenta" to="/projects">
                <i className="fas fa-terminal" aria-hidden="true" />
                Browse builds
              </Link>
            </div>
          </div>

          <Window title="System vitals" id="PID 2099">
            <div className="cp-vitals">
              {stats.map((item) => (
                <Vital key={item.id} item={item} />
              ))}
              <div className="cp-vital" style={{ borderBottom: 'none' }}>
                <span className="cp-vital__label">Location</span>
                <span className="cp-vital__value" style={{ fontSize: '0.82rem' }}>
                  {profile.location}
                </span>
              </div>
            </div>
          </Window>
        </div>
      </section>

      <section className="pv-section">
        <div className="pv-container">
          <h2 className="cp-section-title">Directive</h2>
          <div className="cp-grid cp-grid--split" style={{ marginTop: '1.5rem' }}>
            <Window title="Mission statement" id="0x01">
              <p className="cp-body">{profile.mission}</p>
              <div style={{ marginTop: '1.5rem' }}>
                <Link className="cp-btn cp-btn--ghost" to="/about">
                  Read full profile
                </Link>
              </div>
            </Window>

            <Window title="Uplink" id="0x02">
              <p className="cp-body" style={{ fontSize: '0.82rem' }}>
                Open to collaboration, contract work and anything that needs a stubborn
                debugger. Response time is measured in hours, not weeks.
              </p>
              <div style={{ marginTop: '1.5rem' }}>
                <Link className="cp-btn" to="/contact">
                  Establish uplink
                </Link>
              </div>
            </Window>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
