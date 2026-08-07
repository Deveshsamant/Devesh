import React from 'react';
import { Link } from 'react-router-dom';

/** Connection lost — the console-menu framing of a 404. */
const NotFound = () => (
  <div className="lb-page">
    <span className="lb-eyebrow">
      <span>Connection lost</span>
    </span>

    <p className="lb-404__code" aria-hidden="true">
      404
    </p>

    <h1 className="lb-section-title" style={{ marginTop: '0.5rem' }}>
      Match not found
    </h1>

    <p className="lb-body" style={{ marginTop: '1.25rem' }}>
      That lobby does not exist any more. Pick a mode from the menu, or drop straight back
      into the loadout.
    </p>

    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '2rem' }}>
      <Link className="lb-btn lb-btn--primary" to="/">
        <span>Return to lobby</span>
      </Link>
      <Link className="lb-btn" to="/projects">
        <span>View loadout</span>
      </Link>
    </div>
  </div>
);

export default NotFound;
