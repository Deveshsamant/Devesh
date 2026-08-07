import React from 'react';
import { Link } from 'react-router-dom';

/** Nothing at this depth. */
const NotFound = () => (
  <div className="at-page" style={{ textAlign: 'center' }}>
    <div className="pv-container">
      <p className="at-404__code" aria-hidden="true">
        404
      </p>
      <h1 className="at-section-title" style={{ marginTop: '1rem' }}>
        Nothing at this depth
      </h1>
      <p className="at-lede" style={{ margin: '1.25rem auto 2.5rem' }}>
        The sonar comes back empty. Everything that exists is one bubble away in the cluster
        below.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link className="at-btn" to="/">
          Back to the surface
        </Link>
        <Link className="at-btn at-btn--ghost" to="/projects">
          Explore the reef
        </Link>
      </div>
    </div>
  </div>
);

export default NotFound;
