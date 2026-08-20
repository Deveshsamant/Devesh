import React from 'react';
import { useReveal } from '../shell';
import { apps } from '../data';

/**
 * My Apps.
 *
 * Same card grammar as Projects, but the action is a download or a store link
 * rather than a modal — so the card is a plain article with an explicit button
 * instead of a clickable card.
 */
const Apps = () => {
  useReveal([]);

  return (
    <>
      <section className="m-head">
        <div className="m-head__kicker">My Apps</div>
        <h1 className="m-head__title">
          Built and
          <br />
          shipped
        </h1>
        <p className="m-head__lead">
          Installable software for Windows, Android and Chrome. Sizes are stated up front — one of
          these is 95 MB.
        </p>
      </section>

      <section className="m-section--grid">
        <div className="m-cards">
          {apps.map((app) => (
            <article key={app.id} className="m-card m-reveal" style={{ cursor: 'default' }}>
              <div className="m-card__media">
                <img
                  src={app.image}
                  alt={app.title}
                  loading="lazy"
                  decoding="async"
                  width="640"
                  height="400"
                />
              </div>
              <div className="m-card__body">
                <div className="m-card__kicker">
                  {app.platform} · {app.type} · {app.size}
                </div>
                <h3 className="m-card__title">{app.title}</h3>
                <p className="m-card__short">{app.description}</p>

                <div className="m-tags">
                  {app.features.map((f) => (
                    <span key={f} className="m-tag">
                      {f}
                    </span>
                  ))}
                </div>

                <div className="m-card__actions">
                  <a
                    className="m-btn m-btn--primary m-btn--sm"
                    href={app.href}
                    // A Web Store listing is a link out; everything else is a
                    // file the browser should save.
                    target={app.external ? '_blank' : undefined}
                    rel={app.external ? 'noopener noreferrer' : undefined}
                    download={app.external ? undefined : true}
                  >
                    {app.cta}
                  </a>
                  <span
                    style={{
                      alignSelf: 'center',
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: '0.16em',
                      textTransform: 'uppercase',
                      color: 'var(--color-neutral-700)',
                    }}
                  >
                    v{app.version}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
};

export default Apps;
