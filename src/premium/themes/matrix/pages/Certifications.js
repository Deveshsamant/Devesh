import React from 'react';
import { certifications } from '../../../data';
import { useTilt } from '../../../engine/interactions';

const Cert = ({ cert }) => {
  const tiltRef = useTilt({ max: 10, scale: 1.02, glare: true, perspective: 760 });

  return (
    <article ref={tiltRef} className="mx-rec pv-tilt">
      <span className="pv-glare" aria-hidden="true" />
      <div className="mx-rec__media">
        <img src={cert.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
        <span className="mx-rec__tag pv-depth-3">verified</span>
      </div>

      <div className="mx-rec__body">
        <div className="mx-out__head">
          <h3 className="mx-out__title pv-depth-2">{cert.title}</h3>
          <span className="mx-out__meta">{cert.year}</span>
        </div>
        <p className="mx-dim">
          {cert.issuer} · {cert.hours}
        </p>
        <p className="mx-rec__desc">{cert.description}</p>

        <ul className="mx-flags pv-depth-1">
          {cert.tech.map((tech) => (
            <li key={tech} className="mx-flag">
              {tech.toLowerCase().replace(/[\s/]/g, '-')}
            </li>
          ))}
        </ul>

        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }} className="pv-depth-3">
          <a className="mx-btn" href={cert.verify} target="_blank" rel="noopener noreferrer">
            verify
          </a>
          <a className="mx-btn" href={cert.download} target="_blank" rel="noopener noreferrer">
            open pdf
          </a>
        </div>
      </div>
    </article>
  );
};

const Certifications = () => (
  <div className="mx-page">
    <div className="pv-container">
      <p className="mx-prompt">
        <span>cat certs/*.sig</span>
      </p>
      <h1 className="mx-title" style={{ margin: '1rem 0', fontSize: 'clamp(1.7rem,5vw,3.4rem)' }}>
        3 <em>signatures</em>
      </h1>
      <p className="mx-body">
        Each record resolves to the issuer&rsquo;s own verification endpoint. Nothing
        self-signed.
      </p>

      <div className="mx-grid">
        {certifications.map((cert) => (
          <Cert key={cert.id} cert={cert} />
        ))}
      </div>
    </div>
  </div>
);

export default Certifications;
