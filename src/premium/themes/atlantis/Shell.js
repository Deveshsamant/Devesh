import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SceneHost from '../../engine/SceneHost';
import Effects from '../../engine/Effects';
import { useSecretWord } from '../../engine/interactions';
import { profile, socials, withLabels } from '../../data';
import OceanScene from './scenes/OceanScene';
import './atlantis.css';

const NAV = withLabels({
  home: 'Surface',
  about: 'The Diver',
  projects: 'Reef',
  myapps: 'Salvage',
  certifications: 'Charts',
  contact: 'Signal',
});

const Nav = () => {
  const { pathname } = useLocation();

  return (
    <nav className="at-nav" aria-label="Primary">
      {NAV.map((route, index) => (
        <Link
          key={route.id}
          to={route.path}
          className={`at-nav__link${pathname === route.path ? ' is-active' : ''}`}
          aria-current={pathname === route.path ? 'page' : undefined}
          // Each bubble bobs on its own period so the cluster never looks rigid.
          style={{ '--at-bob': `${4 + index * 0.55}s` }}
        >
          <i className={route.icon} aria-hidden="true" />
          <span>{route.label}</span>
        </Link>
      ))}
    </nav>
  );
};

const Footer = () => (
  <footer className="at-footer">
    <div className="pv-container">
      <p className="at-section-title">Still diving.</p>

      <ul className="at-footer__socials">
        {socials.map((social) => (
          <li key={social.id}>
            <a
              className="at-footer__social"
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

      <p className="at-meta">
        {profile.location} · © {new Date().getFullYear()} {profile.name}
      </p>
    </div>
  </footer>
);

const Shell = ({ children }) => {
  const [abyss, setAbyss] = useState(false);

  useSecretWord('dive', () => {
    setAbyss(true);
    setTimeout(() => setAbyss(false), 3600);
  });

  return (
    <>
      <SceneHost
        className="at-sea"
        persist
        alpha={false}
        camera={{ position: [0, 2, 24], fov: 52, near: 0.1, far: 70 }}
        fallback={
          <div
            className="at-sea"
            style={{
              background:
                'radial-gradient(ellipse at 50% 0%, rgba(159, 232, 255, 0.26), transparent 55%),' +
                'radial-gradient(ellipse at 22% 62%, rgba(95, 208, 197, 0.18), transparent 55%),' +
                'radial-gradient(ellipse at 78% 40%, rgba(255, 158, 207, 0.12), transparent 50%),' +
                'linear-gradient(180deg, #052a3e 0%, #01131f 65%, #000810 100%)',
            }}
          />
        }
      >
        <OceanScene />
        <Effects bloomIntensity={1.1} bloomThreshold={0.5} vignette={0.4} />
      </SceneHost>

      <Nav />
      {children}
      <Footer />

      {abyss && (
        <div className="at-abyss" role="status">
          <p>Something down here is looking back.</p>
        </div>
      )}
    </>
  );
};

export default Shell;
