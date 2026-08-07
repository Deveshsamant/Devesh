import React from 'react';
import { Link } from 'react-router-dom';

/** Target not acquired. */
const NotFound = () => (
  <div className="jv-page" style={{ textAlign: 'center' }}>
    <div className="pv-container">
      <p className="jv-404__code" aria-hidden="true">
        404
      </p>
      <p className="jv-eyebrow" style={{ marginTop: '1rem' }}>
        No return signal
      </p>
      <h1 className="jv-section-title" style={{ justifyContent: 'center', margin: '1.25rem 0' }}>
        Target not acquired
      </h1>
      <p className="jv-body" style={{ margin: '0 auto 2.5rem' }}>
        Nothing is mapped to this address. The nav cluster has every live system.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link className="jv-btn" to="/">
          Return to core
        </Link>
        <Link className="jv-btn jv-btn--gold" to="/projects">
          Scan systems
        </Link>
      </div>
    </div>
  </div>
);

export default NotFound;
