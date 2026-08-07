import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SceneHost from '../../engine/SceneHost';
import Effects from '../../engine/Effects';
import { useQuality } from '../../context/PremiumContext';
import { useSecretWord } from '../../engine/interactions';
import { profile, socials, withLabels } from '../../data';
import CityScene from './scenes/CityScene';
import './cyberpunk.css';

/** Route vocabulary — the OS calls things by its own names. */
const NAV = withLabels({
  home: 'Root',
  about: 'Profile',
  projects: 'Builds',
  myapps: 'Binaries',
  certifications: 'Creds',
  hobbies: 'Offline',
  contact: 'Uplink',
});

/** Live clock in the taskbar. Ticks once a second, isolated so only it renders. */
const Clock = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="cp-nav__clock" aria-hidden="true">
      {String(now.getHours()).padStart(2, '0')}:{String(now.getMinutes()).padStart(2, '0')}:
      {String(now.getSeconds()).padStart(2, '0')} · NIGHT CITY
    </span>
  );
};

const Nav = () => {
  const { pathname } = useLocation();

  return (
    <nav className="cp-nav" aria-label="Primary">
      <Link to="/" className="cp-nav__brand">
        <span className="cp-nav__brand-mark" aria-hidden="true">
          DS
        </span>
        <span>{profile.name}</span>
      </Link>

      <ul className="cp-nav__links">
        {NAV.map((route) => (
          <li key={route.id}>
            <Link
              to={route.path}
              className={`cp-nav__link${pathname === route.path ? ' is-active' : ''}`}
              aria-current={pathname === route.path ? 'page' : undefined}
            >
              {route.label}
            </Link>
          </li>
        ))}
      </ul>

      <Clock />
    </nav>
  );
};

const Footer = () => (
  <footer className="cp-footer">
    <div className="pv-container cp-footer__inner">
      <div>
        <p className="cp-eyebrow">Uplink open</p>
        <p className="cp-footer__meta" style={{ marginTop: '0.5rem' }}>
          {profile.location} · {profile.email}
        </p>
      </div>

      <ul className="cp-footer__socials">
        {socials.map((social) => (
          <li key={social.id}>
            <a
              className="cp-footer__social"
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

      <p className="cp-footer__meta">
        © {new Date().getFullYear()} {profile.name} — build 20.99
      </p>
    </div>
  </footer>
);

/**
 * Theme shell.
 *
 * The city canvas is mounted once here, fixed behind everything, and `persist`
 * keeps it alive across route changes — rebuilding a 220-instance skyline on
 * every navigation would be a visible hitch. The scene is the only WebGL
 * context this theme creates; individual pages composite DOM over it.
 */
const Shell = ({ children }) => {
  const quality = useQuality();
  const [overdrive, setOverdrive] = useState(false);

  // Easter egg: type "netrunner" anywhere outside a form field.
  useSecretWord('netrunner', () => {
    setOverdrive(true);
    setTimeout(() => setOverdrive(false), 3200);
  });

  return (
    <>
      <SceneHost
        className="cp-city"
        persist
        alpha={false}
        camera={{ position: [0, 14, 46], fov: 42, near: 0.5, far: 220 }}
        fallback={
          // No WebGL: a static gradient skyline stand-in so the page still
          // reads as a city at night rather than a flat black rectangle.
          <div
            className="cp-city"
            style={{
              background:
                'radial-gradient(ellipse at 50% 85%, rgba(37,244,255,0.18), transparent 55%),' +
                'radial-gradient(ellipse at 20% 70%, rgba(255,45,149,0.16), transparent 50%),' +
                'linear-gradient(180deg, #04050c 0%, #0a0c1a 60%, #04050c 100%)',
            }}
          />
        }
      >
        <CityScene overdrive={overdrive} />
        <Effects
          bloomIntensity={overdrive ? 1.8 : 1.05}
          bloomThreshold={0.45}
          chromatic={quality.tier === 'low' ? 0 : 1.4}
          vignette={0.45}
        />
      </SceneHost>

      <Nav />
      {children}
      <Footer />

      {overdrive && (
        <div className="cp-overdrive" role="status">
          <p>Overdrive engaged</p>
        </div>
      )}
    </>
  );
};

export default Shell;
