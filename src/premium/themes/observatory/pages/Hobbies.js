import React from 'react';
import { gameProfiles, staticGameStats, useChessStats } from '../../../data';

/** Leisure hours, logged like everything else at the station. */
const Hobbies = () => {
  const [chess, refreshChess] = useChessStats();
  const valuesFor = (id) => (id === 'chess' ? chess : staticGameStats[id]);

  return (
    <div className="ob-page">
      <div className="pv-container">
        <p className="ob-eyebrow">Leisure</p>
        <h1 className="ob-title" style={{ margin: '1.25rem auto 1.5rem', fontSize: 'clamp(2.4rem,7vw,5rem)' }}>
          Off <em>duty</em>
        </h1>
        <p className="ob-lede" style={{ margin: '0 auto 3.5rem' }}>
          Three games I take more seriously than I should. Chess ratings are live from
          Chess.com.
        </p>

        <div
          style={{
            display: 'grid',
            gap: '1.5rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 20rem), 1fr))',
          }}
        >
          {gameProfiles.map((game) => {
            const values = valuesFor(game.id);
            const loading = game.id === 'chess' && chess.status === 'loading';

            return (
              <article key={game.id} className="ob-panel" style={{ '--ob-tint': game.accent }}>
                <p className="ob-meta">{game.platform}</p>
                <h3 className="ob-planet__name" style={{ marginTop: '0.4rem' }}>
                  <i className={game.icon} aria-hidden="true" /> {game.title}
                </h3>
                <p className="ob-meta" style={{ marginTop: '0.3rem', letterSpacing: '0.1em' }}>
                  {game.handle}
                </p>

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
                        className="ob-coord__value"
                        style={{ margin: 0, fontSize: '1.6rem', opacity: loading ? 0.35 : 1 }}
                      >
                        {loading ? '···' : values[metric.key]}
                      </dd>
                      <dt className="ob-meta" style={{ marginTop: '0.2rem' }}>
                        {metric.label}
                      </dt>
                    </div>
                  ))}
                </dl>

                <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1.75rem' }}>
                  <a
                    className="ob-btn ob-btn--small ob-btn--ghost"
                    href={game.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Profile
                  </a>
                  {game.live && (
                    <button type="button" className="ob-btn ob-btn--small" onClick={refreshChess}>
                      Refresh
                    </button>
                  )}
                </div>

                {game.id === 'chess' && chess.status === 'error' && (
                  <p className="ob-field__error" style={{ marginTop: '0.9rem' }} role="status">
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
