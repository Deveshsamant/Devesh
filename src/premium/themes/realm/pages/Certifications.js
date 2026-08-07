import React from 'react';
import { certifications } from '../../../data';

/** Trophies — each one attested by the guild that granted it. */
const Certifications = () => (
  <div className="rl-page">
    <p className="rl-eyebrow">The trophy hall</p>
    <h1 className="rl-title" style={{ margin: '1.2rem 0', fontSize: 'clamp(2.2rem,6vw,4.2rem)' }}>
      Won and <em>witnessed</em>
    </h1>
    <p className="rl-lede">
      Every trophy links back to the guild that granted it. None are self-declared.
    </p>

    <div className="rl-grid">
      {certifications.map((cert) => (
        <article key={cert.id} className="rl-scroll rl-chest" style={{ '--rl-rarity': cert.accent }}>
          <div className="rl-chest__lid">
            <img src={cert.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
            <span className="rl-chest__rarity">{cert.year}</span>
          </div>

          <div className="rl-chest__body">
            <p className="rl-meta">
              {cert.issuer} · {cert.hours}
            </p>
            <h3 className="rl-chest__title">{cert.title}</h3>
            <p className="rl-chest__desc">{cert.description}</p>

            <ul className="rl-loot">
              {cert.tech.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>

            <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              <a
                className="rl-btn rl-btn--small rl-btn--gold"
                href={cert.verify}
                target="_blank"
                rel="noopener noreferrer"
              >
                Attest
              </a>
              <a
                className="rl-btn rl-btn--small"
                href={cert.download}
                target="_blank"
                rel="noopener noreferrer"
              >
                The deed
              </a>
            </div>
          </div>
        </article>
      ))}
    </div>
  </div>
);

export default Certifications;
