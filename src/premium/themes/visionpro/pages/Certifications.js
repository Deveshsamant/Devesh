import React from 'react';
import { certifications } from '../../../data';

/** Learning — every credential links to the issuer's own record. */
const Certifications = () => (
  <div className="vp-page">
    <div className="pv-container">
      <p className="vp-eyebrow">Learning</p>
      <h1 className="vp-title" style={{ marginTop: '0.75rem', fontSize: 'clamp(2.2rem,6vw,4rem)' }}>
        Courses <em>completed</em>
      </h1>
      <p className="vp-lede" style={{ marginTop: '1.25rem' }}>
        Each one is verifiable at the source. Nothing here is self-reported.
      </p>

      <div className="vp-grid">
        {certifications.map((cert) => (
          <article key={cert.id} className="vp-glass vp-card">
            <div className="vp-card__media">
              <img src={cert.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
            </div>

            <div className="vp-card__body">
              <p className="vp-meta">
                {cert.issuer} · {cert.year} · {cert.hours}
              </p>
              <h3 className="vp-card__title">{cert.title}</h3>
              <p className="vp-card__desc">{cert.description}</p>

              <ul className="vp-pills">
                {cert.tech.map((tech) => (
                  <li key={tech} className="vp-pill">
                    {tech}
                  </li>
                ))}
              </ul>

              <div className="vp-card__actions">
                <a
                  className="vp-btn vp-btn--small vp-btn--primary"
                  href={cert.verify}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Verify
                </a>
                <a
                  className="vp-btn vp-btn--small"
                  href={cert.download}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Certificate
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
