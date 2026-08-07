import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SceneHost from '../../engine/SceneHost';
import Effects from '../../engine/Effects';
import { useSecretWord } from '../../engine/interactions';
import { profile, socials, withLabels } from '../../data';
import GlassScene from './scenes/GlassScene';
import './visionpro.css';

/** Plain, calm nouns — the spatial-OS voice is understatement. */
const NAV = withLabels({
  home: 'Home',
  about: 'About',
  projects: 'Work',
  myapps: 'Apps',
  certifications: 'Learning',
  hobbies: 'Play',
  contact: 'Contact',
});

const Dock = () => {
  const { pathname } = useLocation();

  return (
    <nav className="vp-dock" aria-label="Primary">
      {NAV.map((route) => (
        <Link
          key={route.id}
          to={route.path}
          className={`vp-dock__link${pathname === route.path ? ' is-active' : ''}`}
          aria-current={pathname === route.path ? 'page' : undefined}
        >
          <i className={route.icon} aria-hidden="true" />
          <span>{route.label}</span>
        </Link>
      ))}
    </nav>
  );
};

const Footer = () => (
  <footer className="vp-footer">
    <div className="pv-container">
      <p className="vp-section-title">Let&rsquo;s build something.</p>

      <ul className="vp-footer__socials">
        {socials.map((social) => (
          <li key={social.id}>
            <a
              className="vp-footer__social"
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

      <p className="vp-meta">
        {profile.location} · © {new Date().getFullYear()} {profile.name}
      </p>
    </div>
  </footer>
);

const Shell = ({ children }) => {
  const [bloom, setBloom] = useState(false);

  useSecretWord('spatial', () => {
    setBloom(true);
    setTimeout(() => setBloom(false), 3200);
  });

  return (
    <>
      <SceneHost
        className="vp-space"
        persist
        alpha={false}
        camera={{ position: [0, 0, 9], fov: 40, near: 0.1, far: 60 }}
        fallback={
          <div
            className="vp-space"
            style={{
              background:
                'radial-gradient(ellipse at 25% 35%, rgba(74, 125, 255, 0.35), transparent 55%),' +
                'radial-gradient(ellipse at 78% 62%, rgba(255, 122, 184, 0.3), transparent 55%),' +
                'radial-gradient(ellipse at 55% 20%, rgba(143, 107, 255, 0.25), transparent 50%),' +
                '#0a0a12',
            }}
          />
        }
      >
        <GlassScene />
        <Effects bloomIntensity={0.65} bloomThreshold={0.72} vignette={0.2} />
      </SceneHost>

      <Dock />
      {children}
      <Footer />

      {bloom && (
        <div className="vp-bloom" role="status">
          <p>Everything is glass.</p>
        </div>
      )}
    </>
  );
};

export default Shell;
