import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SceneHost from '../../engine/SceneHost';
import Effects from '../../engine/Effects';
import { useSecretWord, useUiSound } from '../../engine/interactions';
import { useQuality } from '../../context/PremiumContext';
import { profile, socials, withLabels } from '../../data';
import LobbyScene from './scenes/LobbyScene';
import './lobby.css';

const NAV = withLabels({
  home: 'Play',
  about: 'Operator',
  projects: 'Loadout',
  myapps: 'Armory',
  certifications: 'Mastery',
  hobbies: 'Career',
  contact: 'Squad Up',
});

/** Which camera framing each route asks the rig for. */
const FOCUS_BY_PATH = {
  '/': 'home',
  '/projects': 'wide',
  '/myapps': 'wide',
  '/about': 'close',
  '/certifications': 'close',
  '/hobbies': 'wide',
  '/contact': 'close',
};

const Nav = ({ play }) => {
  const { pathname } = useLocation();

  return (
    <nav className="lb-nav" aria-label="Primary">
      <Link to="/" className="lb-nav__brand">
        {profile.name}
      </Link>

      <ul className="lb-nav__links">
        {NAV.map((route, index) => (
          <li key={route.id}>
            <Link
              to={route.path}
              className={`lb-nav__link${pathname === route.path ? ' is-active' : ''}`}
              aria-current={pathname === route.path ? 'page' : undefined}
              // Menu blip on hover, a lower confirm tone on click. Both are
              // synthesised, so no audio files are downloaded.
              onMouseEnter={() => play(560, { type: 'square', gain: 0.02, duration: 0.05 })}
              onClick={() => play(320, { type: 'square', gain: 0.03, duration: 0.09 })}
            >
              <span className="lb-nav__index">{String(index + 1).padStart(2, '0')}</span>
              {route.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

const Footer = () => (
  <footer className="lb-footer">
    <div className="lb-footer__inner">
      <p className="lb-meta">
        {profile.location} · © {new Date().getFullYear()} {profile.name}
      </p>

      <ul className="lb-footer__socials">
        {socials.map((social) => (
          <li key={social.id}>
            <a
              className="lb-footer__social"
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
  const { pathname } = useLocation();
  const quality = useQuality();
  const [achievement, setAchievement] = useState(false);

  // Sound follows the ambient-effects setting: someone who turned ambience off
  // does not want the menu chirping at them either.
  const play = useUiSound(quality.ambientEffects && !quality.reducedMotion);

  const focus = useMemo(() => FOCUS_BY_PATH[pathname] || 'home', [pathname]);

  useSecretWord('gg', () => {
    setAchievement(true);
    play(880, { type: 'triangle', gain: 0.05, duration: 0.18 });
    setTimeout(() => play(1180, { type: 'triangle', gain: 0.05, duration: 0.25 }), 160);
    setTimeout(() => setAchievement(false), 4500);
  });

  return (
    <>
      <SceneHost
        className="lb-stage"
        persist
        alpha={false}
        shadows
        camera={{ position: [0, 3.2, 11], fov: 45, near: 0.1, far: 90 }}
        fallback={
          <div
            className="lb-stage"
            style={{
              background:
                'radial-gradient(ellipse at 62% 42%, rgba(255, 122, 26, 0.22), transparent 55%),' +
                'radial-gradient(ellipse at 25% 70%, rgba(77, 141, 255, 0.18), transparent 55%),' +
                'radial-gradient(ellipse at 70% 40%, #17202f 0%, #05070d 70%)',
            }}
          />
        }
      >
        <LobbyScene focus={focus} />
        <Effects bloomIntensity={1.15} bloomThreshold={0.5} vignette={0.5} />
      </SceneHost>

      <Nav play={play} />
      {children}
      <Footer />

      {achievement && (
        <div className="lb-achievement" role="status">
          <span className="lb-achievement__icon" aria-hidden="true">
            <i className="fas fa-trophy" />
          </span>
          <span>
            <span className="lb-meta">Achievement unlocked</span>
            <br />
            <strong>Good game — you found the secret.</strong>
          </span>
        </div>
      )}
    </>
  );
};

export default Shell;
