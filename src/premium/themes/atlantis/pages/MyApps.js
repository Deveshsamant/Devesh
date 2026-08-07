import React from 'react';
import { apps } from '../../../data';
import { useReveal } from '../../../engine/interactions';

/** Salvage — things recovered and brought up. */
const Salvage = ({ app }) => {
  const [ref, visible] = useReveal();

  return (
    <article
      ref={ref}
      className="at-bubble at-bubble--soft"
      style={{
        '--at-tint': app.accent,
        textAlign: 'left',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(1.5rem)',
        transition: 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem' }}>
        <div className="at-pod__orb" style={{ width: '5rem', margin: 0, flex: '0 0 auto' }}>
          <div className="at-pod__shell">
            <img src={app.image} alt="" loading="lazy" decoding="async" width="160" height="160" />
          </div>
        </div>
        <div>
          <p className="at-meta">
            <i className={app.platformIcon} aria-hidden="true" /> {app.platform} · v{app.version}
          </p>
          <h3 className="at-pod__title" style={{ marginTop: '0.25rem' }}>
            {app.title}
          </h3>
        </div>
      </div>

      <p className="at-body" style={{ marginTop: '1.15rem', fontSize: '0.9rem' }}>
        {app.description}
      </p>

      <ul className="at-tags" style={{ justifyContent: 'flex-start' }}>
        {app.features.map((feature) => (
          <li key={feature} className="at-tag">
            {feature}
          </li>
        ))}
      </ul>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1.5rem' }}>
        <a className="at-btn at-btn--small" href={app.href} download>
          Bring up {app.type}
        </a>
        <span className="at-meta">{app.size}</span>
      </div>
    </article>
  );
};

const MyApps = () => (
  <div className="at-page" style={{ textAlign: 'center' }}>
    <div className="pv-container">
      <p className="at-eyebrow">Salvage</p>
      <h1 className="at-title" style={{ margin: '1.25rem auto', fontSize: 'clamp(2.2rem,6vw,4.4rem)' }}>
        Three <strong>recoveries</strong>
      </h1>
      <p className="at-lede" style={{ margin: '0 auto 3.5rem' }}>
        Installable builds for Windows and Android. Weights listed before you haul them up.
      </p>

      <div
        style={{
          display: 'grid',
          gap: '1.5rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 21rem), 1fr))',
        }}
      >
        {apps.map((app) => (
          <Salvage key={app.id} app={app} />
        ))}
      </div>
    </div>
  </div>
);

export default MyApps;
