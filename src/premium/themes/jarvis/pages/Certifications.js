import React from 'react';
import { certifications } from '../../../data';

/** Clearance records — verifiable at the issuing authority. */
const Certifications = () => (
  <div className="jv-page">
    <div className="pv-container">
      <p className="jv-eyebrow">Clearance</p>
      <h1 className="jv-title" style={{ marginTop: '1rem', fontSize: 'clamp(2rem,6vw,4rem)' }}>
        <strong>Credentials</strong>
      </h1>
      <p className="jv-body" style={{ marginTop: '1.25rem' }}>
        Each record links to the issuing authority&rsquo;s own verification endpoint.
      </p>

      <div className="jv-grid">
        {certifications.map((cert) => (
          <article key={cert.id} className="jv-panel jv-card">
            <div className="jv-card__media">
              <img src={cert.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
              <span className="jv-card__lock" aria-hidden="true">
                {cert.year} · VERIFIED
              </span>
            </div>

            <div className="jv-card__body">
              <p className="jv-mono">
                {cert.issuer} · {cert.hours}
              </p>
              <h3 className="jv-card__title">{cert.title}</h3>
              <p className="jv-card__desc">{cert.description}</p>

              <ul className="jv-tags">
                {cert.tech.map((tech) => (
                  <li key={tech} className="jv-tag">
                    {tech}
                  </li>
                ))}
              </ul>

              <div className="jv-card__actions">
                <a
                  className="jv-btn jv-btn--small"
                  href={cert.verify}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Verify
                </a>
                <a
                  className="jv-btn jv-btn--small jv-btn--gold"
                  href={cert.download}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Record
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  </div>
);

export default Certifications;
