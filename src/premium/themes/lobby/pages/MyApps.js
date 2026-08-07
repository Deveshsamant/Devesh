import React from 'react';
import { apps } from '../../../data';

/** Armory — installable builds, weights stated before the click. */
const MyApps = () => (
  <div className="lb-page">
    <span className="lb-eyebrow">
      <span>Armory</span>
    </span>

    <h1 className="lb-title" style={{ margin: '1.25rem 0 1rem', fontSize: 'clamp(2.5rem,8vw,6rem)' }}>
      Downloads
    </h1>

    <p className="lb-body">
      Installable builds for Windows and Android. Sizes are listed up front — one of these is
      72 MB.
    </p>

    <div className="lb-grid">
      {apps.map((app) => (
        <article key={app.id} className="lb-card" style={{ '--lb-rarity': app.accent }}>
          <div className="lb-card__media">
            <img src={app.image} alt="" loading="lazy" decoding="async" width="640" height="360" />
            <span className="lb-card__badge">{app.type}</span>
            <span className="lb-card__year" aria-hidden="true">
              {app.size}
            </span>
          </div>

          <div className="lb-card__body">
            <h3 className="lb-card__title">{app.title}</h3>
            <p className="lb-meta">
              <i className={app.platformIcon} aria-hidden="true" /> {app.platform} · v{app.version}
            </p>
            <p className="lb-card__desc">{app.description}</p>

            <ul className="lb-chips">
              {app.features.map((feature) => (
                <li key={feature} className="lb-chip">
                  {feature}
                </li>
              ))}
            </ul>

            <div className="lb-card__actions">
              <a className="lb-btn lb-btn--small lb-btn--primary" href={app.href} download>
                <span>
                  <i className="fas fa-download" aria-hidden="true" /> Install
                </span>
              </a>
            </div>
          </div>
        </article>
      ))}
    </div>
  </div>
);

export default MyApps;
