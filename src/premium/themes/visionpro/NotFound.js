import React from 'react';
import { Link } from 'react-router-dom';

/** Nothing here. Calm about it, in keeping with the theme's voice. */
const NotFound = () => (
  <div className="vp-page" style={{ textAlign: 'center' }}>
    <div className="pv-container">
      <p className="vp-404__code" aria-hidden="true">
        404
      </p>
      <h1 className="vp-section-title" style={{ marginTop: '1rem' }}>
        This space is empty
      </h1>
      <p className="vp-lede" style={{ margin: '1.25rem auto 2.5rem' }}>
        There is nothing at this address. Everything else is one tap away in the dock below.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link className="vp-btn vp-btn--primary" to="/">
          Go home
        </Link>
        <Link className="vp-btn" to="/projects">
          See the work
        </Link>
      </div>
    </div>
  </div>
);

export default NotFound;
