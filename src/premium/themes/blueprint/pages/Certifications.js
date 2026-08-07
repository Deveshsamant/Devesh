import React from 'react';
import { certifications } from '../../../data';
import { useTilt } from '../../../engine/interactions';

const Approval = ({ cert, index }) => {
  const tiltRef = useTilt({ max: 8, scale: 1.02, glare: false, perspective: 1200 });

  return (
    <article ref={tiltRef} className="bp-sheet bp-elev pv-tilt">
      <div className="bp-elev__view">
        <span className="bp-elev__dim pv-depth-3">
          <span>Approved {cert.year}</span>
        </span>
        <img src={cert.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
      </div>

      <div className="bp-sheet__body">
        <h3 className="bp-elev__title pv-depth-2">{cert.title}</h3>
        <p className="bp-dim" style={{ marginTop: '0.35rem' }}>
          {cert.issuer} · {cert.hours}
        </p>
        <p className="bp-elev__desc">{cert.description}</p>

        <ul className="bp-specs pv-depth-1">
          {cert.tech.map((tech) => (
            <li key={tech} className="bp-spec">
              {tech}
            </li>
          ))}
        </ul>

        <div
          className="pv-depth-3"
          style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '1.1rem' }}
        >
          <a className="bp-btn bp-btn--small" href={cert.verify} target="_blank" rel="noopener noreferrer">
            Verify
          </a>
          <a
            className="bp-btn bp-btn--small bp-btn--rev"
            href={cert.download}
            target="_blank"
            rel="noopener noreferrer"
          >
            Certificate
          </a>
        </div>
      </div>

      <div className="bp-sheet__block">
        <strong>A-4{String(index + 1).padStart(2, '0')}</strong>
        <span>{cert.issuer}</span>
        <span>Approved</span>
      </div>
    </article>
  );
};

const Certifications = () => (
  <div className="bp-page">
    <div className="pv-container">
      <p className="bp-label">Sheet A-401 · Approvals</p>
      <h1 className="bp-title" style={{ margin: '1.25rem 0', fontSize: 'clamp(2rem,6vw,4rem)' }}>
        Signed <em>off</em>
      </h1>
      <p className="bp-body">
        Each approval links to the issuing body&rsquo;s own record. None self-certified.
      </p>

      <div className="bp-grid">
        {certifications.map((cert, index) => (
          <Approval key={cert.id} cert={cert} index={index} />
        ))}
      </div>
    </div>
  </div>
);

export default Certifications;
