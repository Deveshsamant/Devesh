import React from 'react';
import { gameProfiles, staticGameStats, useChessStats } from '../../../data';

/** The tavern — where the hero spends the gold. */
const Hobbies = () => {
  const [chess, refreshChess] = useChessStats();
  const valuesFor = (id) => (id === 'chess' ? chess : staticGameStats[id]);

  return (
    <div className="rl-page">
      <p className="rl-eyebrow">The tavern</p>
      <h1 className="rl-title" style={{ margin: '1.2rem 0', fontSize: 'clamp(2.2rem,6vw,4.2rem)' }}>
        Tales of <em>idle hours</em>
      </h1>
      <p className="rl-lede">
        Chess standings are fetched live from Chess.com. The others have no public herald, so
        their tallies read as unknown rather than invented.
      </p>

      <div className="rl-grid">
        {gameProfiles.map((game) => {
          const values = valuesFor(game.id);
          const loading = game.id === 'chess' && chess.status === 'loading';

          return (
            <article key={game.id} className="rl-scroll">
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem' }}>
                <h3 className="rl-chest__title">
                  <i className={game.icon} aria-hidden="true" /> {game.title}
                </h3>
                {game.live && (
                  <span className="rl-meta" style={{ color: 'var(--pv-accent-2)' }}>
                    Live
                  </span>
                )}
              </div>
              <p className="rl-meta" style={{ marginTop: '0.3rem' }}>
                {game.platform} · {game.handle}
              </p>

              <dl
                style={{
                  display: 'grid',
                  gap: '0.9rem',
                  gridTemplateColumns: '1fr 1fr',
                  margin: '1.4rem 0 0',
                }}
              >
                {game.metrics.map((metric) => (
                  <div key={metric.key}>
                    <dd
                      style={{
                        margin: 0,
                        fontFamily: 'var(--pv-font-display)',
                        fontSize: '1.6rem',
                        lineHeight: 1,
                        color: 'var(--pv-accent-2)',
                        opacity: loading ? 0.35 : 1,
                      }}
                    >
                      {loading ? '···' : values[metric.key]}
                    </dd>
                    <dt className="rl-meta" style={{ marginTop: '0.25rem' }}>
                      {metric.label}
                    </dt>
                  </div>
                ))}
              </dl>

              <div style={{ display: 'flex', gap: '0.45rem', marginTop: '1.4rem', flexWrap: 'wrap' }}>
                <a
                  className="rl-btn rl-btn--small"
                  href={game.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  The ledger
                </a>
                {game.live && (
                  <button type="button" className="rl-btn rl-btn--small rl-btn--gold" onClick={refreshChess}>
                    Re-read
                  </button>
                )}
              </div>

              {game.id === 'chess' && chess.status === 'error' && (
                <p className="rl-field__error" style={{ marginTop: '0.8rem' }} role="status">
                  The herald from Chess.com never arrived.
                </p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default Hobbies;
