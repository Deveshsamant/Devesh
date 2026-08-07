import React from 'react';
import { apps } from '../../../data';

/** The armoury — equipment you can actually take with you. */
const MyApps = () => (
  <div className="rl-page">
    <p className="rl-eyebrow">The armoury</p>
    <h1 className="rl-title" style={{ margin: '1.2rem 0', fontSize: 'clamp(2.2rem,6vw,4.2rem)' }}>
      Take it <em>with you</em>
    </h1>
    <p className="rl-lede">
      Three forged tools for Windows and Android. Weights declared before you shoulder them.
    </p>

    <div className="rl-grid">
      {apps.map((app) => (
        <article key={app.id} className="rl-scroll rl-chest" style={{ '--rl-rarity': app.accent }}>
          <div className="rl-chest__lid">
            <img src={app.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
            <span className="rl-chest__rarity">
              {app.type} · {app.size}
            </span>
          </div>

          <div className="rl-chest__body">
            <p className="rl-meta">
              <i className={app.platformIcon} aria-hidden="true" /> {app.platform} · v{app.version}
            </p>
            <h3 className="rl-chest__title">{app.title}</h3>
            <p className="rl-chest__desc">{app.description}</p>

            <ul className="rl-loot">
              {app.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>

            <div style={{ marginTop: '0.5rem' }}>
              <a className="rl-btn rl-btn--small rl-btn--gold" href={app.href} download>
                Claim {app.type}
              </a>
            </div>
          </div>
        </article>
      ))}
    </div>
  </div>
);

export default MyApps;
