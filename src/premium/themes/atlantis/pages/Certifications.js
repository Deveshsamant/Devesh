import React from 'react';
import { certifications } from '../../../data';
import { useReveal } from '../../../engine/interactions';

/** Charts — bearings taken and independently attested. */
const Chart = ({ cert }) => {
  const [ref, visible] = useReveal();

  return (
    <article
      ref={ref}
      className="at-bubble at-bubble--soft"
      style={{
        '--at-tint': cert.accent,
        textAlign: 'left',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(1.5rem)',
        transition: 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <p className="at-meta">
        {cert.issuer} · {cert.year} · {cert.hours}
      </p>
      <h3 className="at-pod__title" style={{ marginTop: '0.5rem' }}>
        {cert.title}
      </h3>
      <p className="at-body" style={{ marginTop: '0.85rem', fontSize: '0.9rem' }}>
        {cert.description}
      </p>

      <ul className="at-tags" style={{ justifyContent: 'flex-start' }}>
        {cert.tech.map((tech) => (
          <li key={tech} className="at-tag">
            {tech}
          </li>
        ))}
      </ul>

      <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
        <a className="at-btn at-btn--small" href={cert.verify} target="_blank" rel="noopener noreferrer">
          Verify
        </a>
        <a
          className="at-btn at-btn--small at-btn--ghost"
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
  <div className="at-page" style={{ textAlign: 'center' }}>
    <div className="pv-container">
      <p className="at-eyebrow">Charts</p>
      <h1 className="at-title" style={{ margin: '1.25rem auto', fontSize: 'clamp(2.2rem,6vw,4.4rem)' }}>
        Bearings <strong>taken</strong>
      </h1>
      <p className="at-lede" style={{ margin: '0 auto 3.5rem' }}>
        Every chart links back to the issuer&rsquo;s own record.
      </p>

      <div
        style={{
          display: 'grid',
          gap: '1.5rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 20rem), 1fr))',
        }}
      >
        {certifications.map((cert) => (
          <Chart key={cert.id} cert={cert} />
        ))}
      </div>
    </div>
  </div>
);

export default Certifications;
