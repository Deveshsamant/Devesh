import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SceneHost from '../../engine/SceneHost';
import { useSecretWord } from '../../engine/interactions';
import { profile, socials, withLabels } from '../../data';
import CityPlanScene from './scenes/CityPlanScene';
import './blueprint.css';

const NAV = withLabels({
  home: 'General Arrangement',
  about: 'Specification',
  projects: 'Elevations',
  myapps: 'Schedules',
  certifications: 'Approvals',
  contact: 'Correspondence',
});

/** Sheet numbers, in drawing-set order. */
const SHEET = {
  home: 'A-000',
  about: 'A-101',
  projects: 'A-201',
  myapps: 'A-301',
  certifications: 'A-401',
  contact: 'A-501',
};

const Nav = () => {
  const { pathname } = useLocation();

  return (
    <nav className="bp-nav" aria-label="Primary">
      <Link to="/" className="bp-nav__brand">
        {profile.name}
      </Link>
      <div className="bp-nav__links">
        {NAV.map((route) => (
          <Link
            key={route.id}
            to={route.path}
            className={`bp-nav__link${pathname === route.path ? ' is-active' : ''}`}
            aria-current={pathname === route.path ? 'page' : undefined}
          >
            <span className="bp-nav__sheet">{SHEET[route.id]}</span>
            {route.label}
          </Link>
        ))}
      </div>
    </nav>
  );
};

/** The footer is the sheet's title block. */
const Footer = () => (
  <footer className="bp-footer">
    <div className="bp-footer__row">
      <span className="bp-dim">Project</span>
      <strong style={{ fontSize: '0.82rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
        {profile.name} — Portfolio
      </strong>
      <ul className="bp-footer__socials">
        {socials.map((social) => (
          <li key={social.id}>
            <a
              className="bp-footer__social"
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
    <div className="bp-footer__row">
      <span className="bp-dim">Location · {profile.location}</span>
      <span className="bp-dim">Scale · 1:1</span>
      <span className="bp-dim" style={{ marginLeft: 'auto' }}>
        Rev {new Date().getFullYear()} · Drawn by {profile.firstName}
      </span>
    </div>
  </footer>
);

const Shell = ({ children }) => {
  const [revised, setRevised] = useState(false);

  useSecretWord('drafting', () => {
    setRevised(true);
    setTimeout(() => setRevised(false), 3400);
  });

  return (
    <>
      <SceneHost
        className="bp-model"
        persist
        alpha={false}
        camera={{ position: [0, 26, 52], fov: 42, near: 0.5, far: 160 }}
        fallback={
          <div
            className="bp-model"
            style={{
              background:
                'radial-gradient(ellipse at 50% 70%, rgba(159, 212, 255, 0.14), transparent 55%),' +
                '#061d38',
            }}
          />
        }
      >
        <CityPlanScene />
        {/* Deliberately no bloom or post-processing: a drawing has crisp lines,
            and glow would read as a rendering error rather than a style. */}
      </SceneHost>

      <Nav />
      {children}
      <Footer />

      {revised && (
        <div className="bp-revision" role="status">
          <p>Revision A — approved</p>
        </div>
      )}
    </>
  );
};

export default Shell;
