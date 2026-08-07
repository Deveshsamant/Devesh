import React from 'react';
import { certifications } from '../../../data';
import { useTilt } from '../../../engine/interactions';

const Checkpoint = ({ cert }) => {
  const tiltRef = useTilt({ max: 12, scale: 1.03, glare: true, perspective: 850 });

  return (
    <article ref={tiltRef} className="nu-node pv-tilt">
      <span className="pv-glare" aria-hidden="true" />
      <div className="nu-node__media">
        <img src={cert.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
      </div>

      <p className="nu-meta">
        {cert.issuer} · {cert.year} · {cert.hours}
      </p>
      <h3 className="nu-node__title pv-depth-2">{cert.title}</h3>
      <p className="nu-node__desc">{cert.description}</p>

      <ul className="nu-chips pv-depth-1">
        {cert.tech.map((tech) => (
          <li key={tech} className="nu-chip">
            {tech}
          </li>
        ))}
      </ul>

      <div
        className="pv-depth-3"
        style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1.1rem' }}
      >
        <a className="nu-btn nu-btn--small" href={cert.verify} target="_blank" rel="noopener noreferrer">
          Verify
        </a>
        <a
          className="nu-btn nu-btn--small nu-btn--ghost"
          href={cert.download}
          target="_blank"
          rel="noopener noreferrer"
        >
          Certificate
        </a>
      </div>
    </article>
  );
};

const Certifications = () => (
  <div className="nu-page">
    <p className="nu-tag">Training</p>
    <h1 className="nu-title" style={{ margin: '1.25rem 0', fontSize: 'clamp(2.2rem,6vw,4.4rem)' }}>
      Three <strong>checkpoints</strong>
    </h1>
    <p className="nu-lede">
      Each checkpoint links to the issuer&rsquo;s own verification record.
    </p>

    <div className="nu-grid">
      {certifications.map((cert) => (
        <Checkpoint key={cert.id} cert={cert} />
      ))}
    </div>
  </div>
);

export default Certifications;
