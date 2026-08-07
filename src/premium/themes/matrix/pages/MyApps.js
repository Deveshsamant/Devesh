import React from 'react';
import { apps } from '../../../data';
import { useTilt } from '../../../engine/interactions';

const Binary = ({ app }) => {
  const tiltRef = useTilt({ max: 10, scale: 1.02, glare: true, perspective: 760 });

  return (
    <article ref={tiltRef} className="mx-rec pv-tilt">
      <span className="pv-glare" aria-hidden="true" />
      <div className="mx-rec__media">
        <img src={app.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
        <span className="mx-rec__tag pv-depth-3">
          {app.type} · {app.size}
        </span>
      </div>

      <div className="mx-rec__body">
        <div className="mx-out__head">
          <h3 className="mx-out__title pv-depth-2">{app.title}</h3>
          <span className="mx-out__meta">v{app.version}</span>
        </div>
        <p className="mx-dim">{app.platform}</p>
        <p className="mx-rec__desc">{app.description}</p>

        <ul className="mx-flags pv-depth-1">
          {app.features.map((feature) => (
            <li key={feature} className="mx-flag">
              {feature.toLowerCase().replace(/[\s/]/g, '-')}
            </li>
          ))}
        </ul>

        <div className="pv-depth-3">
          <a className="mx-btn" href={app.href} download>
            wget {app.type.toLowerCase()}
          </a>
        </div>
      </div>
    </article>
  );
};

const MyApps = () => (
  <div className="mx-page">
    <div className="pv-container">
      <p className="mx-prompt">
        <span>ls -lh bin/</span>
      </p>
      <h1 className="mx-title" style={{ margin: '1rem 0', fontSize: 'clamp(1.7rem,5vw,3.4rem)' }}>
        3 <em>binaries</em>
      </h1>
      <p className="mx-body">
        Installable builds for Windows and Android. Sizes shown before transfer.
      </p>

      <div className="mx-grid">
        {apps.map((app) => (
          <Binary key={app.id} app={app} />
        ))}
      </div>
    </div>
  </div>
);

export default MyApps;
