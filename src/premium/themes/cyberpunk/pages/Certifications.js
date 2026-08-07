import React, { useMemo, useState } from 'react';
import { certificationCategories, certifications } from '../../../data';
import { useTilt } from '../../../engine/interactions';

/** Credential vault. Every entry links to an independently verifiable record. */

const CertCard = ({ cert }) => {
  const tiltRef = useTilt({ max: 7, scale: 1.015, glare: false });

  return (
    <article ref={tiltRef} className="cp-window cp-project">
      <div className="cp-project__media">
        <img src={cert.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
        <span className="cp-project__index" aria-hidden="true">
          {cert.year}
        </span>
        <span className="cp-project__cat">{cert.issuer}</span>
      </div>

      <div className="cp-project__body">
        <h3 className="cp-project__title">{cert.title}</h3>
        <p className="cp-project__desc">{cert.description}</p>

        <ul className="cp-project__tech">
          {cert.tech.map((tech) => (
            <li key={tech} className="cp-tag">
              {tech}
            </li>
          ))}
        </ul>

        <div className="cp-vital" style={{ borderBottom: 'none', paddingBottom: 0 }}>
          <span className="cp-vital__label">Coursework</span>
          <span className="cp-vital__value" style={{ fontSize: '0.9rem' }}>
            {cert.hours}
          </span>
        </div>

        <div className="cp-project__actions">
          <a
            className="cp-project__action"
            href={cert.verify}
            target="_blank"
            rel="noopener noreferrer"
          >
            Verify
          </a>
          <a className="cp-project__action" href={cert.download} target="_blank" rel="noopener noreferrer">
            Certificate
          </a>
        </div>
      </div>
    </article>
  );
};

const Certifications = () => {
  const [active, setActive] = useState('all');
  const visible = useMemo(
    () => (active === 'all' ? certifications : certifications.filter((c) => c.category === active)),
    [active]
  );

  return (
    <div className="cp-page">
      <div className="pv-container">
        <p className="cp-eyebrow">Verified credentials</p>
        <h1 className="cp-title" style={{ margin: '1rem 0 1.5rem', fontSize: 'clamp(2rem,6vw,4rem)' }}>
          <span className="cp-glitch" data-text="Creds">
            Creds
          </span>
        </h1>
        <p className="cp-body" style={{ marginBottom: '2.5rem' }}>
          Every credential below links to the issuer&rsquo;s own verification record. Nothing
          here is self-attested.
        </p>

        <div className="cp-filters" role="group" aria-label="Filter certifications">
          {certificationCategories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`cp-filter${active === category.id ? ' is-active' : ''}`}
              aria-pressed={active === category.id}
              onClick={() => setActive(category.id)}
            >
              {category.label}
            </button>
          ))}
        </div>

        <div className="cp-grid cp-grid--cards">
          {visible.map((cert) => (
            <CertCard key={cert.id} cert={cert} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Certifications;
