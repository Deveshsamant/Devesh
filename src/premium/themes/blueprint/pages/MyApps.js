import React from 'react';
import { apps } from '../../../data';
import { useTilt } from '../../../engine/interactions';

const Item = ({ app, index }) => {
  const tiltRef = useTilt({ max: 8, scale: 1.02, glare: false, perspective: 1200 });

  return (
    <article ref={tiltRef} className="bp-sheet bp-elev pv-tilt">
      <div className="bp-elev__view">
        <span className="bp-elev__dim pv-depth-3">
          <span>
            {app.type} · {app.size}
          </span>
        </span>
        <img src={app.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
      </div>

      <div className="bp-sheet__body">
        <h3 className="bp-elev__title pv-depth-2">{app.title}</h3>
        <p className="bp-dim" style={{ marginTop: '0.35rem' }}>
          <i className={app.platformIcon} aria-hidden="true" /> {app.platform} · v{app.version}
        </p>
        <p className="bp-elev__desc">{app.description}</p>

        <ul className="bp-specs pv-depth-1">
          {app.features.map((feature) => (
            <li key={feature} className="bp-spec">
              {feature}
            </li>
          ))}
        </ul>

        <div className="pv-depth-3" style={{ marginTop: '1.1rem' }}>
          <a className="bp-btn bp-btn--small" href={app.href} download>
            Issue {app.type}
          </a>
        </div>
      </div>

      <div className="bp-sheet__block">
        <strong>A-3{String(index + 1).padStart(2, '0')}</strong>
        <span>{app.platform}</span>
        <span>{app.size}</span>
      </div>
    </article>
  );
};

const MyApps = () => (
  <div className="bp-page">
    <div className="pv-container">
      <p className="bp-label">Sheet A-301 · Schedules</p>
      <h1 className="bp-title" style={{ margin: '1.25rem 0', fontSize: 'clamp(2rem,6vw,4rem)' }}>
        Issued <em>for use</em>
      </h1>
      <p className="bp-body">
        Installable builds for Windows and Android. File sizes scheduled before issue.
      </p>

      <div className="bp-grid">
        {apps.map((app, index) => (
          <Item key={app.id} app={app} index={index} />
        ))}
      </div>
    </div>
  </div>
);

export default MyApps;
