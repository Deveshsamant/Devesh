import React from 'react';
import { apps } from '../../../data';

/** Apps, presented the way an app store would. */
const MyApps = () => (
  <div className="vp-page">
    <div className="pv-container">
      <p className="vp-eyebrow">Apps</p>
      <h1 className="vp-title" style={{ marginTop: '0.75rem', fontSize: 'clamp(2.2rem,6vw,4rem)' }}>
        Ready to <em>install</em>
      </h1>
      <p className="vp-lede" style={{ marginTop: '1.25rem' }}>
        Three finished applications for Windows and Android. Download sizes are shown before
        you commit.
      </p>

      <div className="vp-grid">
        {apps.map((app) => (
          <article key={app.id} className="vp-glass vp-card">
            <div className="vp-card__media">
              <img src={app.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
            </div>

            <div className="vp-card__body">
              <p className="vp-meta">
                <i className={app.platformIcon} aria-hidden="true" /> {app.platform} · v
                {app.version} · {app.size}
              </p>
              <h3 className="vp-card__title">{app.title}</h3>
              <p className="vp-card__desc">{app.description}</p>

              <ul className="vp-pills">
                {app.features.map((feature) => (
                  <li key={feature} className="vp-pill">
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="vp-card__actions">
                <a className="vp-btn vp-btn--small vp-btn--primary" href={app.href} download>
                  Get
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
