import React from 'react';
import { certifications } from '../../../data';

/** Mastery — credentials, each linking to the issuer's own record. */
const Certifications = () => (
  <div className="lb-page">
    <span className="lb-eyebrow">
      <span>Mastery</span>
    </span>

    <h1 className="lb-title" style={{ margin: '1.25rem 0 1rem', fontSize: 'clamp(2.5rem,8vw,6rem)' }}>
      Unlocked
    </h1>

    <p className="lb-body">
      Every badge below links to the issuer&rsquo;s verification record. Nothing here is
      self-reported.
    </p>

    <div className="lb-grid">
      {certifications.map((cert) => (
        <article key={cert.id} className="lb-card" style={{ '--lb-rarity': cert.accent }}>
          <div className="lb-card__media">
            <img src={cert.image} alt="" loading="lazy" decoding="async" width="640" height="360" />
            <span className="lb-card__badge">{cert.issuer}</span>
            <span className="lb-card__year" aria-hidden="true">
              {cert.year}
            </span>
          </div>

          <div className="lb-card__body">
            <h3 className="lb-card__title">{cert.title}</h3>
            <p className="lb-card__desc">{cert.description}</p>

            <ul className="lb-chips">
              {cert.tech.map((tech) => (
                <li key={tech} className="lb-chip">
                  {tech}
                </li>
              ))}
            </ul>

            <p className="lb-meta">{cert.hours} of coursework</p>

            <div className="lb-card__actions">
              <a
                className="lb-btn lb-btn--small lb-btn--primary"
                href={cert.verify}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Verify</span>
              </a>
              <a
                className="lb-btn lb-btn--small"
                href={cert.download}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Certificate</span>
              </a>
            </div>
          </div>
        </article>
      ))}
    </div>
  </div>
);

export default Certifications;
