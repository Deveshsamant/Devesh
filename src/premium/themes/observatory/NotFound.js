import React from 'react';
import { Link } from 'react-router-dom';

/** Nothing at these coordinates. */
const NotFound = () => (
  <div className="ob-page">
    <div className="pv-container">
      <p className="ob-404__code" aria-hidden="true">
        404
      </p>
      <p className="ob-eyebrow" style={{ marginTop: '-1rem' }}>
        Empty field
      </p>
      <h1 className="ob-section-title" style={{ margin: '1.25rem auto' }}>
        Nothing at these coordinates
      </h1>
      <p className="ob-lede" style={{ margin: '0 auto 2.5rem' }}>
        The telescope points here and finds only background radiation. The catalogue below is
        current.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link className="ob-btn" to="/">
          Back to the observatory
        </Link>
        <Link className="ob-btn ob-btn--ghost" to="/projects">
          Survey the worlds
        </Link>
      </div>
    </div>
  </div>
);

export default NotFound;
