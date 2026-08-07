import React from 'react';
import { Link } from 'react-router-dom';

/** No such node. */
const NotFound = () => (
  <div className="nu-page">
    <p className="nu-tag">Lookup failed</p>
    <p className="nu-404__code" aria-hidden="true" style={{ marginTop: '1rem' }}>
      404
    </p>
    <h1 className="nu-section-title" style={{ marginTop: '1.25rem' }}>
      No node at this address
    </h1>
    <p className="nu-lede" style={{ marginTop: '1.25rem' }}>
      Nothing in the graph resolves here. Every reachable node is in the cluster to the side.
    </p>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '2rem' }}>
      <Link className="nu-btn" to="/">
        Return to root
      </Link>
      <Link className="nu-btn nu-btn--ghost" to="/projects">
        Query memory
      </Link>
    </div>
  </div>
);

export default NotFound;
