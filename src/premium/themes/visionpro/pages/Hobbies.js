import React from 'react';
import { gameProfiles, staticGameStats, useChessStats } from '../../../data';

/** Play — live Chess.com numbers, honest dashes for the rest. */
const Hobbies = () => {
  const [chess, refreshChess] = useChessStats();
  const valuesFor = (id) => (id === 'chess' ? chess : staticGameStats[id]);

  return (
    <div className="vp-page">
      <div className="pv-container">
        <p className="vp-eyebrow">Play</p>
        <h1 className="vp-title" style={{ marginTop: '0.75rem', fontSize: 'clamp(2.2rem,6vw,4rem)' }}>
          Off the <em>clock</em>
        </h1>
        <p className="vp-lede" style={{ marginTop: '1.25rem' }}>
          Chess ratings update live from Chess.com.
        </p>

        <div className="vp-grid">
          {gameProfiles.map((game) => {
            const values = valuesFor(game.id);
            const loading = game.id === 'chess' && chess.status === 'loading';

            return (
              <article key={game.id} className="vp-glass">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span
                    style={{
                      display: 'grid',
                      placeItems: 'center',
                      width: '2.6rem',
                      height: '2.6rem',
                      borderRadius: '0.9rem',
                      background: game.accent,
                      color: '#0a0a12',
                    }}
                    aria-hidden="true"
                  >
                    <i className={game.icon} />
                  </span>
                  <div>
                    <h3 className="vp-card__title">{game.title}</h3>
                    <p className="vp-meta">{game.handle}</p>
                  </div>
                </div>

                <dl
                  style={{
                    display: 'grid',
                    gap: '1rem',
                    gridTemplateColumns: '1fr 1fr',
                    margin: '1.75rem 0 0',
                  }}
                >
                  {game.metrics.map((metric) => (
                    <div key={metric.key}>
                      <dd
                        style={{
                          margin: 0,
                          fontFamily: 'var(--pv-font-display)',
                          fontSize: '1.7rem',
                          fontWeight: 600,
                          letterSpacing: '-0.03em',
                          opacity: loading ? 0.35 : 1,
                        }}
                      >
                        {loading ? '···' : values[metric.key]}
                      </dd>
                      <dt className="vp-meta" style={{ marginTop: '0.2rem' }}>
                        {metric.label}
                      </dt>
                    </div>
                  ))}
                </dl>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.75rem' }}>
                  <a
                    className="vp-btn vp-btn--small"
                    href={game.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Profile
                  </a>
                  {game.live && (
                    <button type="button" className="vp-btn vp-btn--small" onClick={refreshChess}>
                      Refresh
                    </button>
                  )}
                </div>

                {game.id === 'chess' && chess.status === 'error' && (
                  <p className="vp-field__error" style={{ marginTop: '0.9rem' }} role="status">
                    Chess.com is unreachable right now.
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
