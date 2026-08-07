import React from 'react';
import { apps } from '../../../data';
import { useTilt } from '../../../engine/interactions';

const Artifact = ({ app }) => {
  const tiltRef = useTilt({ max: 12, scale: 1.03, glare: true, perspective: 850 });

  return (
    <article ref={tiltRef} className="nu-node pv-tilt">
      <span className="pv-glare" aria-hidden="true" />
      <div className="nu-node__media">
        <img src={app.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
      </div>

      <p className="nu-meta">
        <i className={app.platformIcon} aria-hidden="true" /> {app.platform} · v{app.version} ·{' '}
        {app.size}
      </p>
      <h3 className="nu-node__title pv-depth-2">{app.title}</h3>
      <p className="nu-node__desc">{app.description}</p>

      <ul className="nu-chips pv-depth-1">
        {app.features.map((feature) => (
          <li key={feature} className="nu-chip">
            {feature}
          </li>
        ))}
      </ul>

      <div className="pv-depth-3" style={{ marginTop: '1.1rem' }}>
        <a className="nu-btn nu-btn--small" href={app.href} download>
          Download {app.type}
        </a>
      </div>
    </article>
  );
};

const MyApps = () => (
  <div className="nu-page">
    <p className="nu-tag">Artifacts</p>
    <h1 className="nu-title" style={{ margin: '1.25rem 0', fontSize: 'clamp(2.2rem,6vw,4.4rem)' }}>
      Three <strong>exports</strong>
    </h1>
    <p className="nu-lede">
      Installable builds for Windows and Android. Payload sizes declared up front.
    </p>

    <div className="nu-grid">
      {apps.map((app) => (
        <Artifact key={app.id} app={app} />
      ))}
    </div>
  </div>
);

export default MyApps;
