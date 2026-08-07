import React from 'react';
import { Link } from 'react-router-dom';

/** Off the edge of the map. */
const NotFound = () => (
  <div className="rl-page" style={{ textAlign: 'center' }}>
    <p className="rl-404__code" aria-hidden="true">
      404
    </p>
    <p className="rl-eyebrow" style={{ marginTop: '1rem' }}>
      Uncharted
    </p>
    <h1 className="rl-title" style={{ margin: '1.25rem 0', fontSize: 'clamp(1.8rem,5vw,3.2rem)' }}>
      Here be <em>nothing</em>
    </h1>
    <p className="rl-lede" style={{ margin: '0 auto 2.5rem' }}>
      You have wandered past the edge of the map. The quest log has every road that leads
      somewhere.
    </p>
    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
      <Link className="rl-btn rl-btn--gold" to="/">
        Return to the realm
      </Link>
      <Link className="rl-btn" to="/projects">
        Open the vault
      </Link>
    </div>
  </div>
);

export default NotFound;
