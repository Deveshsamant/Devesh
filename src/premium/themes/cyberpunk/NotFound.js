import React from 'react';
import { Link } from 'react-router-dom';

/** Sector-not-found. Same 404 semantics, dressed as a failed grid lookup. */
const NotFound = () => (
  <div className="cp-page">
    <div className="pv-container cp-404">
      <div>
        <p className="cp-eyebrow" style={{ justifyContent: 'center' }}>
          Grid lookup failed
        </p>
        <p className="cp-404__code" aria-hidden="true">
          404
        </p>
        <h1 className="cp-section-title" style={{ justifyContent: 'center', margin: '1rem 0' }}>
          Sector does not exist
        </h1>
        <p className="cp-body" style={{ margin: '0 auto 2rem' }}>
          This address is not mapped to anything in the district. The routing table below is
          current.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link className="cp-btn" to="/">
            Return to root
          </Link>
          <Link className="cp-btn cp-btn--magenta" to="/projects">
            Browse builds
          </Link>
        </div>
      </div>
    </div>
  </div>
);

export default NotFound;
