import React from 'react';
import { gameProfiles, staticGameStats, useChessStats } from '../../../data';
import Window from '../components/Window';

/**
 * Offline activity.
 *
 * Chess numbers are live from the Chess.com public API. Valorant and Clash
 * Royale need server-side keys, so their metrics render as em-dashes with a
 * link to the real profile rather than invented figures.
 */

const StatGrid = ({ metrics, values, loading }) => (
  <dl
    style={{
      display: 'grid',
      gap: '0.75rem',
      gridTemplateColumns: 'repeat(auto-fit, minmax(6.5rem, 1fr))',
      margin: 0,
    }}
  >
    {metrics.map((metric) => (
      <div key={metric.key}>
        <dd
          className="cp-vital__value"
          style={{ margin: 0, fontSize: '1.5rem', opacity: loading ? 0.4 : 1 }}
        >
          {loading ? '···' : values[metric.key]}
        </dd>
        <dt className="cp-vital__label">{metric.label}</dt>
      </div>
    ))}
  </dl>
);

const Hobbies = () => {
  const [chess, refreshChess] = useChessStats();

  const valuesFor = (id) => (id === 'chess' ? chess : staticGameStats[id]);

  return (
    <div className="cp-page">
      <div className="pv-container">
        <p className="cp-eyebrow">Off the clock</p>
        <h1 className="cp-title" style={{ margin: '1rem 0 1.5rem', fontSize: 'clamp(2rem,6vw,4rem)' }}>
          <span className="cp-glitch" data-text="Offline">
            Offline
          </span>
        </h1>
        <p className="cp-body" style={{ marginBottom: '2.5rem' }}>
          Three games I take more seriously than I should. Chess ratings are pulled live from
          Chess.com.
        </p>

        <div className="cp-grid cp-grid--cards">
          {gameProfiles.map((game) => (
            <Window key={game.id} title={game.title} id={game.platform.toUpperCase()}>
              <p className="cp-timeline__period" style={{ marginBottom: '0.25rem' }}>
                {game.subtitle}
              </p>
              <p className="cp-timeline__org" style={{ marginBottom: '1.25rem' }}>
                <i className={game.icon} aria-hidden="true" /> {game.handle}
              </p>

              <StatGrid
                metrics={game.metrics}
                values={valuesFor(game.id)}
                loading={game.id === 'chess' && chess.status === 'loading'}
              />

              <div className="cp-project__actions" style={{ marginTop: '1.5rem' }}>
                <a
                  className="cp-project__action"
                  href={game.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Profile
                </a>
                {game.live && (
                  <button type="button" className="cp-project__action" onClick={refreshChess}>
                    Refresh
                  </button>
                )}
              </div>

              {game.id === 'chess' && chess.status === 'error' && (
                <p className="cp-field__error" style={{ marginTop: '0.75rem' }} role="status">
                  Chess.com is unreachable right now.
                </p>
              )}
            </Window>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Hobbies;
