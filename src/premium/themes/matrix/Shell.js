import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SceneHost from '../../engine/SceneHost';
import Effects from '../../engine/Effects';
import { useSecretWord } from '../../engine/interactions';
import { profile, socials, withLabels } from '../../data';
import RainScene from './scenes/RainScene';
import './matrix.css';

/** Routes are commands. */
const NAV = withLabels({
  home: 'root',
  about: 'whoami',
  projects: 'ls builds',
  myapps: 'ls bin',
  certifications: 'certs',
  contact: 'connect',
});

const Nav = () => {
  const { pathname } = useLocation();

  return (
    <nav className="mx-nav" aria-label="Primary">
      <span className="mx-nav__host">visitor@deveshsamant</span>
      <ul className="mx-nav__links">
        {NAV.map((route) => (
          <li key={route.id}>
            <Link
              to={route.path}
              className={`mx-nav__link${pathname === route.path ? ' is-active' : ''}`}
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
  <footer className="mx-footer">
    <div className="pv-container">
      <p className="mx-prompt">
        <span>echo $CONTACT</span>
      </p>
      <ul className="mx-footer__socials">
        {socials.map((social) => (
          <li key={social.id}>
            <a
              className="mx-footer__social"
              href={social.url}
              target={social.url.startsWith('http') ? '_blank' : undefined}
              rel={social.url.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              {social.label.toLowerCase()}
            </a>
          </li>
        ))}
      </ul>
      <p className="mx-dim">
        {profile.location} · session {new Date().getFullYear()} · connection secure
      </p>
    </div>
  </footer>
);

const Shell = ({ children }) => {
  const [wake, setWake] = useState(false);

  useSecretWord('neo', () => {
    setWake(true);
    setTimeout(() => setWake(false), 3600);
  });

  return (
    <>
      <SceneHost
        className="mx-rain"
        persist
        alpha={false}
        camera={{ position: [0, 0, 26], fov: 55, near: 0.1, far: 80 }}
        fallback={
          <div
            className="mx-rain"
            style={{
              background:
                'repeating-linear-gradient(to bottom, rgba(0,255,106,0.05) 0 2px, transparent 2px 5px),' +
                'radial-gradient(ellipse at 50% 30%, rgba(0, 200, 83, 0.16), transparent 60%),' +
                '#000806',
            }}
          />
        }
      >
        <RainScene />
        <Effects bloomIntensity={1.25} bloomThreshold={0.4} noise={0.06} vignette={0.6} />
      </SceneHost>

      <Nav />
      {children}
      <Footer />

      {wake && (
        <div className="mx-wake" role="status">
          <p>Wake up.</p>
        </div>
      )}
    </>
  );
};

export default Shell;
