import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SceneHost from '../../engine/SceneHost';
import Effects from '../../engine/Effects';
import { useSecretWord } from '../../engine/interactions';
import { profile, socials, withLabels } from '../../data';
import RealmScene from './scenes/RealmScene';
import './realm.css';

const NAV = withLabels({
  home: 'The Realm',
  about: 'The Hero',
  projects: 'Treasure Vault',
  myapps: 'Armoury',
  certifications: 'Trophies',
  hobbies: 'Tavern',
  contact: 'Send a Raven',
});

const Nav = () => {
  const { pathname } = useLocation();

  return (
    <nav className="rl-nav" aria-label="Primary">
      <span className="rl-nav__brand">Quest Log</span>
      <ul className="rl-nav__links">
        {NAV.map((route) => (
          <li key={route.id}>
            <Link
              to={route.path}
              className={`rl-nav__link${pathname === route.path ? ' is-active' : ''}`}
              aria-current={pathname === route.path ? 'page' : undefined}
            >
              <span className="rl-nav__seal" aria-hidden="true" />
              {route.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

const Footer = () => (
  <footer className="rl-footer">
    <div className="pv-container">
      <p className="rl-eyebrow">Here ends the chronicle</p>
      <p className="rl-section-title" style={{ justifyContent: 'center', marginTop: '0.9rem' }}>
        <span>May your builds compile</span>
      </p>

      <ul className="rl-footer__socials">
        {socials.map((social) => (
          <li key={social.id}>
            <a
              className="rl-footer__social"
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

      <p className="rl-meta">
        {profile.location} · © {new Date().getFullYear()} {profile.name}
      </p>
    </div>
  </footer>
);

const Shell = ({ children }) => {
  const [levelUp, setLevelUp] = useState(false);

  useSecretWord('xyzzy', () => {
    setLevelUp(true);
    setTimeout(() => setLevelUp(false), 3400);
  });

  return (
    <>
      <SceneHost
        className="rl-map"
        persist
        alpha={false}
        shadows
        camera={{ position: [0, 13, 30], fov: 48, near: 0.1, far: 90 }}
        fallback={
          <div
            className="rl-map"
            style={{
              background:
                'radial-gradient(ellipse at 50% 62%, rgba(79, 122, 58, 0.35), transparent 52%),' +
                'radial-gradient(ellipse at 30% 30%, rgba(200, 164, 92, 0.18), transparent 55%),' +
                'linear-gradient(180deg, #1d2942 0%, #141d2b 60%, #0b0f17 100%)',
            }}
          />
        }
      >
        <RealmScene />
        <Effects bloomIntensity={0.95} bloomThreshold={0.62} vignette={0.55} />
      </SceneHost>

      <Nav />
      {children}
      <Footer />

      {levelUp && (
        <div className="rl-levelup" role="status">
          <p>Level up! You found the hollow.</p>
        </div>
      )}
    </>
  );
};

export default Shell;
