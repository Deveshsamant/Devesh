import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SceneHost from '../../engine/SceneHost';
import Effects from '../../engine/Effects';
import { useSecretWord } from '../../engine/interactions';
import { profile, socials, withLabels } from '../../data';
import NeuralScene from './scenes/NeuralScene';
import './neural.css';

const NAV = withLabels({
  home: 'Root node',
  about: 'Identity',
  projects: 'Memory',
  myapps: 'Artifacts',
  certifications: 'Training',
  contact: 'Input',
});

const Nav = () => {
  const { pathname } = useLocation();

  return (
    <nav className="nu-nav" aria-label="Primary">
      {NAV.map((route) => (
        <Link
          key={route.id}
          to={route.path}
          className={`nu-nav__link${pathname === route.path ? ' is-active' : ''}`}
          aria-current={pathname === route.path ? 'page' : undefined}
        >
          <span className="nu-nav__node" aria-hidden="true" />
          {route.label}
        </Link>
      ))}
    </nav>
  );
};

const Footer = () => (
  <footer className="nu-footer">
    <p className="nu-tag">Output layer</p>
    <p className="nu-section-title" style={{ marginTop: '0.9rem' }}>
      Still training.
    </p>

    <ul className="nu-footer__socials">
      {socials.map((social) => (
        <li key={social.id}>
          <a
            className="nu-footer__social"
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

    <p className="nu-meta">
      {profile.location} · © {new Date().getFullYear()} {profile.name}
    </p>
  </footer>
);

const Shell = ({ children }) => {
  const [awake, setAwake] = useState(false);

  useSecretWord('sentient', () => {
    setAwake(true);
    setTimeout(() => setAwake(false), 3600);
  });

  return (
    <>
      <SceneHost
        className="nu-brain"
        persist
        alpha={false}
        camera={{ position: [0, 0, 26], fov: 50, near: 0.1, far: 70 }}
        fallback={
          <div
            className="nu-brain"
            style={{
              background:
                'radial-gradient(ellipse at 50% 45%, rgba(125, 249, 255, 0.2), transparent 45%),' +
                'radial-gradient(ellipse at 28% 62%, rgba(91, 75, 255, 0.24), transparent 50%),' +
                'radial-gradient(ellipse at 74% 34%, rgba(255, 143, 199, 0.14), transparent 48%),' +
                '#06040f',
            }}
          />
        }
      >
        <NeuralScene />
        <Effects bloomIntensity={1.35} bloomThreshold={0.32} vignette={0.35} />
      </SceneHost>

      <Nav />
      {children}
      <Footer />

      {awake && (
        <div className="nu-awake" role="status">
          <p>I know what you are.</p>
        </div>
      )}
    </>
  );
};

export default Shell;
