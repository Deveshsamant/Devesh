import React from 'react';
import { gameProfiles, staticGameStats, useChessStats } from '../../../data';

/** Recreation telemetry. */
const Hobbies = () => {
  const [chess, refreshChess] = useChessStats();
  const valuesFor = (id) => (id === 'chess' ? chess : staticGameStats[id]);

  return (
    <div className="jv-page">
      <div className="pv-container">
        <p className="jv-eyebrow">Recreation</p>
        <h1 className="jv-title" style={{ marginTop: '1rem', fontSize: 'clamp(2rem,6vw,4rem)' }}>
          <strong>Telemetry</strong>
        </h1>
        <p className="jv-body" style={{ marginTop: '1.25rem' }}>
          Chess figures stream live from the Chess.com API. The other two have no public
          browser-callable endpoint, so their fields read as unavailable rather than invented.
        </p>

        <div className="jv-grid">
          {gameProfiles.map((game) => {
            const values = valuesFor(game.id);
            const loading = game.id === 'chess' && chess.status === 'loading';

            return (
              <article key={game.id} className="jv-panel">
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem' }}>
                  <h3 className="jv-card__title">{game.title}</h3>
                  {game.live && (
                    <span className="jv-mono" style={{ color: 'var(--pv-accent-2)' }}>
                      LIVE
                    </span>
                  )}
                </div>
                <p className="jv-mono" style={{ marginTop: '0.35rem' }}>
                  {game.platform} · {game.handle}
                </p>

                <dl
                  style={{
                    display: 'grid',
                    gap: '0.9rem',
                    gridTemplateColumns: '1fr 1fr',
                    margin: '1.5rem 0 0',
                  }}
                >
                  {game.metrics.map((metric) => (
                    <div key={metric.key}>
                      <dd
                        style={{
                          margin: 0,
                          fontFamily: 'var(--pv-font-mono)',
                          fontSize: '1.5rem',
                          fontWeight: 600,
                          color: 'var(--pv-accent)',
                          textShadow: 'var(--jv-glow)',
                          opacity: loading ? 0.35 : 1,
                        }}
                      >
                        {loading ? '···' : values[metric.key]}
                      </dd>
                      <dt className="jv-mono" style={{ marginTop: '0.2rem' }}>
                        {metric.label}
                      </dt>
                    </div>
                  ))}
                </dl>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
                  <a
                    className="jv-btn jv-btn--small"
                    href={game.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Profile
                  </a>
                  {game.live && (
                    <button type="button" className="jv-btn jv-btn--small jv-btn--gold" onClick={refreshChess}>
                      Re-scan
                    </button>
                  )}
                </div>

                {game.id === 'chess' && chess.status === 'error' && (
                  <p className="jv-field__error" style={{ marginTop: '0.9rem' }} role="status">
                    Link to Chess.com unavailable
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Hobbies;
