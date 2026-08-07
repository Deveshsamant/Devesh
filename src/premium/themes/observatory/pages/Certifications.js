import React from 'react';
import { certifications } from '../../../data';
import { useReveal } from '../../../engine/interactions';

/** Credentials as star charts — each one independently verifiable. */
const Chart = ({ cert }) => {
  const [ref, visible] = useReveal();

  return (
    <article
      ref={ref}
      className="ob-panel"
      style={{
        '--ob-tint': cert.accent,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(1.5rem)',
        transition: 'opacity 0.7s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <p className="ob-meta">
        {cert.issuer} · {cert.year}
      </p>
      <h3 className="ob-planet__name" style={{ marginTop: '0.5rem' }}>
        {cert.title}
      </h3>
      <p className="ob-body" style={{ marginTop: '0.9rem', fontSize: '0.88rem' }}>
        {cert.description}
      </p>

      <ul className="ob-planet__tags" style={{ justifyContent: 'flex-start' }}>
        {cert.tech.map((tech) => (
          <li key={tech} className="ob-tag">
            {tech}
          </li>
        ))}
      </ul>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '1.5rem' }}>
        <a
          className="ob-btn ob-btn--small"
          href={cert.verify}
          target="_blank"
          rel="noopener noreferrer"
        >
          Verify
        </a>
        <a
          className="ob-btn ob-btn--small ob-btn--ghost"
          href={cert.download}
          target="_blank"
          rel="noopener noreferrer"
        >
          Certificate
        </a>
        <span className="ob-meta" style={{ marginLeft: 'auto' }}>
          {cert.hours}
        </span>
      </div>
    </article>
  );
};

const Certifications = () => (
  <div className="ob-page">
    <div className="pv-container">
      <p className="ob-eyebrow">Charts</p>
      <h1 className="ob-title" style={{ margin: '1.25rem auto 1.5rem', fontSize: 'clamp(2.4rem,7vw,5rem)' }}>
        Verified <em>bearings</em>
      </h1>
      <p className="ob-lede" style={{ margin: '0 auto 3.5rem' }}>
        Every credential links back to the issuer&rsquo;s own record. Nothing here is
        self-attested.
      </p>

      <div
        style={{
          display: 'grid',
          gap: '1.5rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 21rem), 1fr))',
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
