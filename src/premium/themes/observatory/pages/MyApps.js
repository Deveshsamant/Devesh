import React from 'react';
import { apps } from '../../../data';
import { useReveal } from '../../../engine/interactions';

/** Downloads framed as probes dispatched from the station. */
const Probe = ({ app }) => {
  const [ref, visible] = useReveal();

  return (
    <article
      ref={ref}
      className="ob-panel"
      style={{
        '--ob-tint': app.accent,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(1.5rem)',
        transition: 'opacity 0.7s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <div
          className="ob-planet__body"
          style={{ width: '5.5rem', margin: 0, flex: '0 0 auto' }}
        >
          <img src={app.image} alt="" loading="lazy" decoding="async" width="176" height="176" />
        </div>
        <div>
          <p className="ob-meta">
            <i className={app.platformIcon} aria-hidden="true" /> {app.platform} · v{app.version}
          </p>
          <h3 className="ob-planet__name" style={{ marginTop: '0.3rem' }}>
            {app.title}
          </h3>
        </div>
      </div>

      <p className="ob-body" style={{ marginTop: '1.25rem', fontSize: '0.88rem' }}>
        {app.description}
      </p>

      <ul className="ob-planet__tags" style={{ justifyContent: 'flex-start' }}>
        {app.features.map((feature) => (
          <li key={feature} className="ob-tag">
            {feature}
          </li>
        ))}
      </ul>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1.5rem' }}>
        <a className="ob-btn ob-btn--small" href={app.href} download>
          Download {app.type}
        </a>
        <span className="ob-meta">{app.size}</span>
      </div>
    </article>
  );
};

const MyApps = () => (
  <div className="ob-page">
    <div className="pv-container">
      <p className="ob-eyebrow">Dispatched</p>
      <h1 className="ob-title" style={{ margin: '1.25rem auto 1.5rem', fontSize: 'clamp(2.4rem,7vw,5rem)' }}>
        Three <em>probes</em>
      </h1>
      <p className="ob-lede" style={{ margin: '0 auto 3.5rem' }}>
        Installable builds for Windows and Android. Weights are listed so nothing surprises you
        after the click.
      </p>

      <div
        style={{
          display: 'grid',
          gap: '1.5rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 22rem), 1fr))',
        }}
      >
        {apps.map((app) => (
          <Probe key={app.id} app={app} />
        ))}
      </div>
    </div>
  </div>
);

export default MyApps;
