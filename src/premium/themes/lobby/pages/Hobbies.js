import React from 'react';
import { gameProfiles, staticGameStats, useChessStats } from '../../../data';

/** Career stats — the one page where the game framing is literal. */
const Hobbies = () => {
  const [chess, refreshChess] = useChessStats();
  const valuesFor = (id) => (id === 'chess' ? chess : staticGameStats[id]);

  return (
    <div className="lb-page">
      <span className="lb-eyebrow">
        <span>Career</span>
      </span>

      <h1 className="lb-title" style={{ margin: '1.25rem 0 1rem', fontSize: 'clamp(2.5rem,8vw,6rem)' }}>
        Ranked
      </h1>

      <p className="lb-body">
        Three games I take more seriously than I should. Chess ratings come straight from the
        Chess.com API.
      </p>

      <div className="lb-columns">
        {gameProfiles.map((game) => {
          const values = valuesFor(game.id);
          const loading = game.id === 'chess' && chess.status === 'loading';

          return (
            <article key={game.id} className="lb-panel" style={{ borderLeftColor: game.accent }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem' }}>
                <h3 className="lb-card__title" style={{ fontSize: '1.5rem' }}>
                  {game.title}
                </h3>
                {game.live && (
                  <span className="lb-meta" style={{ color: game.accent }}>
                    ● Live
                  </span>
                )}
              </div>
              <p className="lb-meta" style={{ marginTop: '0.3rem' }}>
                {game.platform} · {game.handle}
              </p>

              <dl
                style={{
                  display: 'grid',
                  gap: '1rem',
                  gridTemplateColumns: '1fr 1fr',
                  margin: '1.5rem 0 0',
                }}
              >
                {game.metrics.map((metric) => (
                  <div key={metric.key}>
                    <dd
                      style={{
                        margin: 0,
                        fontFamily: 'var(--pv-font-display)',
                        fontSize: '1.8rem',
                        lineHeight: 1,
                        color: 'var(--pv-accent)',
                        opacity: loading ? 0.35 : 1,
                      }}
                    >
                      {loading ? '···' : values[metric.key]}
                    </dd>
                    <dt className="lb-meta" style={{ marginTop: '0.25rem' }}>
                      {metric.label}
                    </dt>
                  </div>
                ))}
              </dl>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
                <a
                  className="lb-btn lb-btn--small"
                  href={game.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Profile</span>
                </a>
                {game.live && (
                  <button type="button" className="lb-btn lb-btn--small" onClick={refreshChess}>
                    <span>Refresh</span>
                  </button>
                )}
              </div>

              {game.id === 'chess' && chess.status === 'error' && (
                <p className="lb-field__error" style={{ marginTop: '0.9rem' }} role="status">
                  Chess.com unreachable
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
