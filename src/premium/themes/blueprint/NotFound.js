import React from 'react';
import { Link } from 'react-router-dom';

/** Sheet not issued. */
const NotFound = () => (
  <div className="bp-page">
    <div className="pv-container">
      <p className="bp-label">Drawing register</p>
      <p className="bp-404__code" aria-hidden="true" style={{ marginTop: '1rem' }}>
        404
      </p>
      <h1 className="bp-section-title" style={{ marginTop: '1.25rem' }}>
        Sheet not issued
      </h1>
      <p className="bp-body" style={{ marginTop: '1.25rem' }}>
        This drawing number is not in the set. The sheet index along the top edge lists every
        issued drawing.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '2rem' }}>
        <Link className="bp-btn" to="/">
          A-000 General arrangement
        </Link>
        <Link className="bp-btn bp-btn--rev" to="/projects">
          A-201 Elevations
        </Link>
      </div>
    </div>
  </div>
);

export default NotFound;
