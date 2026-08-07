import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SceneHost from '../../engine/SceneHost';
import Effects from '../../engine/Effects';
import { useSecretWord } from '../../engine/interactions';
import { profile, socials, withLabels } from '../../data';
import SpaceScene from './scenes/SpaceScene';
import './observatory.css';

/** The observatory names its sections after what it is looking at. */
const NAV = withLabels({
  home: 'Observatory',
  about: 'The Observer',
  projects: 'Worlds',
  myapps: 'Probes',
  certifications: 'Charts',
  hobbies: 'Leisure',
  contact: 'Signal',
});

const Nav = () => {
  const { pathname } = useLocation();

  return (
    <nav className="ob-nav" aria-label="Primary">
      <Link to="/" className="ob-nav__brand">
        <span className="ob-nav__orb" aria-hidden="true" />
        <span>{profile.firstName}</span>
      </Link>

      <ul className="ob-nav__links">
        {NAV.map((route) => (
          <li key={route.id}>
            <Link
              to={route.path}
              className={`ob-nav__link${pathname === route.path ? ' is-active' : ''}`}
              aria-current={pathname === route.path ? 'page' : undefined}
            >
              {route.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

const Footer = () => (
  <footer className="ob-footer">
    <div className="pv-container">
      <p className="ob-eyebrow">End of transmission</p>
      <p className="ob-section-title" style={{ marginTop: '0.75rem' }}>
        Still looking up.
      </p>

      <ul className="ob-footer__socials">
        {socials.map((social) => (
          <li key={social.id}>
            <a
              className="ob-footer__social"
              href={social.url}
              target={social.url.startsWith('http') ? '_blank' : undefined}
              rel={social.url.startsWith('http') ? 'noopener noreferrer' : undefined}
              aria-label={social.label}
            >
              <i className={social.icon} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>

      <p className="ob-meta">
        {profile.location} · © {new Date().getFullYear()} {profile.name}
      </p>
    </div>
  </footer>
);

const Shell = ({ children }) => {
  const [supernova, setSupernova] = useState(false);

  // Easter egg: type "supernova" and the sky goes white.
  useSecretWord('supernova', () => {
    setSupernova(true);
    setTimeout(() => setSupernova(false), 3000);
  });

  return (
    <>
      <SceneHost
        className="ob-sky"
        persist
        alpha={false}
        camera={{ position: [0, 6, 46], fov: 55, near: 0.1, far: 220 }}
        fallback={
          <div
            className="ob-sky"
            style={{
              background:
                'radial-gradient(ellipse at 25% 30%, rgba(142, 63, 212, 0.28), transparent 55%),' +
                'radial-gradient(ellipse at 75% 65%, rgba(44, 143, 184, 0.22), transparent 50%),' +
                'radial-gradient(ellipse at 50% 50%, rgba(240, 168, 104, 0.08), transparent 60%),' +
                '#03040c',
            }}
          />
        }
      >
        <SpaceScene />
        <Effects bloomIntensity={1.3} bloomThreshold={0.35} vignette={0.3} />
      </SceneHost>

      <Nav />
      {children}
      <Footer />

      {supernova && (
        <div className="ob-supernova" role="status">
          <p>A star just went out.</p>
        </div>
      )}
    </>
  );
};

export default Shell;
