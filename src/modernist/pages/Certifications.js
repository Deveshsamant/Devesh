import React from 'react';
import { useReveal } from '../shell';
import { certs } from '../data';

const Certifications = () => {
  useReveal([]);

  return (
    <>
      <section className="m-head">
        <div className="m-head__kicker">Certifications</div>
        <h1 className="m-head__title">
          Signed
          <br />
          off
        </h1>
        <p className="m-head__lead">
          Every credential links back to the issuer&rsquo;s own verification record. Nothing here
          is self-attested.
        </p>
      </section>

      <section className="m-section--grid">
        <div className="m-cards">
          {certs.map((c) => (
            <article key={c.id} className="m-card m-reveal" style={{ cursor: 'default' }}>
              <div className="m-card__media">
                <img
                  src={c.image}
                  alt={c.title}
                  loading="lazy"
                  decoding="async"
                  width="640"
                  height="400"
                />
              </div>
              <div className="m-card__body">
                <div className="m-card__kicker">
                  {c.issuer} · {c.year} · {c.hours}
                </div>
                <h3 className="m-card__title">{c.title}</h3>
                <p className="m-card__short">{c.description}</p>

                <div className="m-tags">
                  {c.tech.map((t) => (
                    <span key={t} className="m-tag">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="m-card__actions">
                  <a
                    className="m-btn m-btn--primary m-btn--sm"
                    href={c.verify}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Verify
                  </a>
                  <a
                    className="m-btn m-btn--secondary m-btn--sm"
                    href={c.download}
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
      </section>
    </>
  );
};

export default Certifications;
