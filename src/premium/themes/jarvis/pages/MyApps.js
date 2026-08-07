import React from 'react';
import { apps } from '../../../data';

/** Deployable packages. */
const MyApps = () => (
  <div className="jv-page">
    <div className="pv-container">
      <p className="jv-eyebrow">Deployment</p>
      <h1 className="jv-title" style={{ marginTop: '1rem', fontSize: 'clamp(2rem,6vw,4rem)' }}>
        <strong>Packages</strong>
      </h1>
      <p className="jv-body" style={{ marginTop: '1.25rem' }}>
        Installable builds for Windows and Android. Payload sizes are declared before transfer.
      </p>

      <div className="jv-grid">
        {apps.map((app) => (
          <article key={app.id} className="jv-panel jv-card">
            <div className="jv-card__media">
              <img src={app.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
              <span className="jv-card__lock" aria-hidden="true">
                {app.type} · {app.size}
              </span>
            </div>

            <div className="jv-card__body">
              <p className="jv-mono">
                <i className={app.platformIcon} aria-hidden="true" /> {app.platform} · v{app.version}
              </p>
              <h3 className="jv-card__title">{app.title}</h3>
              <p className="jv-card__desc">{app.description}</p>

              <ul className="jv-tags">
                {app.features.map((feature) => (
                  <li key={feature} className="jv-tag">
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="jv-card__actions">
                <a className="jv-btn jv-btn--small" href={app.href} download>
                  Transfer {app.type}
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  </div>
);

export default MyApps;
