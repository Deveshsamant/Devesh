import React from 'react';
import { apps } from '../../../data';
import { useTilt } from '../../../engine/interactions';

/**
 * Binary distribution.
 *
 * The download anchors carry `download` so the browser saves rather than
 * navigates, and the file type and weight are stated up front — installers here
 * run to 72MB and nobody should discover that after the click.
 */

const AppCard = ({ app }) => {
  const tiltRef = useTilt({ max: 7, scale: 1.015, glare: false });

  return (
    <article ref={tiltRef} className="cp-window cp-project">
      <div className="cp-project__media">
        <img src={app.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
        <span className="cp-project__index" aria-hidden="true">
          {app.type}
        </span>
        <span className="cp-project__cat">
          <i className={app.platformIcon} aria-hidden="true" /> {app.platform}
        </span>
      </div>

      <div className="cp-project__body">
        <h3 className="cp-project__title">{app.title}</h3>
        <p className="cp-project__desc">{app.description}</p>

        <ul className="cp-project__tech">
          {app.features.map((feature) => (
            <li key={feature} className="cp-tag">
              {feature}
            </li>
          ))}
        </ul>

        <div className="cp-vital" style={{ borderBottom: 'none', paddingBottom: 0 }}>
          <span className="cp-vital__label">v{app.version}</span>
          <span className="cp-vital__value" style={{ fontSize: '0.9rem' }}>
            {app.size}
          </span>
        </div>

        <a className="cp-btn" href={app.href} download style={{ justifyContent: 'center' }}>
          <i className="fas fa-download" aria-hidden="true" />
          Download {app.type}
        </a>
      </div>
    </article>
  );
};

const MyApps = () => (
  <div className="cp-page">
    <div className="pv-container">
      <p className="cp-eyebrow">Distribution</p>
      <h1 className="cp-title" style={{ margin: '1rem 0 1.5rem', fontSize: 'clamp(2rem,6vw,4rem)' }}>
        <span className="cp-glitch" data-text="Binaries">
          Binaries
        </span>
      </h1>
      <p className="cp-body" style={{ marginBottom: '2.5rem' }}>
        Signed builds you can install today. Windows executables and an Android package —
        sizes listed before you commit to the download.
      </p>

      <div className="cp-grid cp-grid--cards">
        {apps.map((app) => (
          <AppCard key={app.id} app={app} />
        ))}
      </div>
    </div>
  </div>
);

export default MyApps;
