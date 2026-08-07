import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SceneHost from '../../engine/SceneHost';
import Effects from '../../engine/Effects';
import { useSecretWord } from '../../engine/interactions';
import { profile, socials, withLabels } from '../../data';
import HudScene from './scenes/HudScene';
import './jarvis.css';

const NAV = withLabels({
  home: 'Core',
  about: 'Operator',
  projects: 'Systems',
  myapps: 'Deploy',
  certifications: 'Clearance',
  hobbies: 'Recreation',
  contact: 'Comms',
});

const Nav = () => {
  const { pathname } = useLocation();

  return (
    <nav className="jv-nav" aria-label="Primary">
      {NAV.map((route) => (
        <Link
          key={route.id}
          to={route.path}
          className={`jv-nav__link${pathname === route.path ? ' is-active' : ''}`}
          aria-current={pathname === route.path ? 'page' : undefined}
        >
          {route.label}
          <span className="jv-nav__dot" aria-hidden="true" />
        </Link>
      ))}
    </nav>
  );
};

const Footer = () => (
  <footer className="jv-footer">
    <div className="pv-container jv-footer__inner">
      <p className="jv-mono">
        {profile.location} · all systems nominal · © {new Date().getFullYear()}
      </p>

      <ul className="jv-footer__socials">
        {socials.map((social) => (
          <li key={social.id}>
            <a
              className="jv-footer__social"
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
    </div>
  </footer>
);

const Shell = ({ children }) => {
  const [suitUp, setSuitUp] = useState(false);

  useSecretWord('jarvis', () => {
    setSuitUp(true);
    setTimeout(() => setSuitUp(false), 3400);
  });

  return (
    <>
      <SceneHost
        className="jv-hud"
        persist
        alpha={false}
        camera={{ position: [0, 0.5, 9.5], fov: 46, near: 0.1, far: 60 }}
        fallback={
          <div
            className="jv-hud"
            style={{
              background:
                'radial-gradient(circle at 50% 46%, rgba(79, 215, 255, 0.24), transparent 46%),' +
                'radial-gradient(circle at 50% 46%, rgba(255, 181, 69, 0.12), transparent 62%),' +
                '#02060c',
            }}
          />
        }
      >
        <HudScene />
        <Effects bloomIntensity={1.45} bloomThreshold={0.3} chromatic={0.8} vignette={0.5} />
      </SceneHost>

      <Nav />
      {children}
      <Footer />

      {suitUp && (
        <div className="jv-suit" role="status">
          <p>Welcome home, sir.</p>
        </div>
      )}
    </>
  );
};

export default Shell;
