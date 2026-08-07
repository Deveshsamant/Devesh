import React from 'react';
import { Link } from 'react-router-dom';

/** Command not found. */
const NotFound = () => (
  <div className="mx-page">
    <div className="pv-container">
      <p className="mx-prompt">
        <span>cat {typeof window !== 'undefined' ? window.location.pathname : '/unknown'}</span>
      </p>
      <p className="mx-404__code" aria-hidden="true">
        404
      </p>
      <p className="mx-section-title" style={{ marginTop: '1rem' }}>
        No such file or directory
      </p>
      <p className="mx-body" style={{ marginTop: '1.25rem' }}>
        That path is not on the filesystem. Run one of the commands in the bar above, or take
        one of these.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '2rem' }}>
        <Link className="mx-btn" to="/">
          cd ~
        </Link>
        <Link className="mx-btn" to="/projects">
          ls builds
        </Link>
      </div>
    </div>
  </div>
);

export default NotFound;
