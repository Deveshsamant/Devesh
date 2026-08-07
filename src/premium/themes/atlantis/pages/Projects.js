import React, { useMemo, useState } from 'react';
import { categories, filterProjects, isLive } from '../../../data';
import { useReveal, useTilt } from '../../../engine/interactions';

/** Each project floats inside its own bubble. */
const Pod = ({ project }) => {
  const [ref, visible] = useReveal();
  // Tilt goes on the orb wrapper, which does not clip — the shell inside keeps
  // the circular mask. Putting both on one node would flatten preserve-3d.
  const tiltRef = useTilt({ max: 15, scale: 1.05, glare: true, perspective: 720 });

  return (
    <article
      ref={ref}
      className="at-pod"
      style={{
        '--at-tint': project.accent,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(2rem)',
        transition: 'opacity 0.9s ease, transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div ref={tiltRef} className="at-pod__orb pv-tilt">
        <div className="at-pod__shell">
          <img src={project.image} alt="" loading="lazy" decoding="async" width="400" height="400" />
          <span className="pv-glare" aria-hidden="true" />
        </div>
        <span className="at-pod__halo" aria-hidden="true" />
      </div>

      <p className="at-meta">{project.categoryLabel}</p>
      <h3 className="at-pod__title">{project.title}</h3>
      <p className="at-pod__desc">{project.blurb}</p>

      <ul className="at-tags">
        {project.tech.map((tech) => (
          <li key={tech} className="at-tag">
            {tech}
          </li>
        ))}
      </ul>

      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1.1rem' }}>
        {isLive(project.demo) ? (
          <a
            className="at-btn at-btn--small"
            href={project.demo}
            target={project.demo.startsWith('http') ? '_blank' : undefined}
            rel={project.demo.startsWith('http') ? 'noopener noreferrer' : undefined}
          >
            Surface it
          </a>
        ) : (
          <span className="at-btn at-btn--small at-btn--ghost" aria-disabled="true">
            Submerged
          </span>
        )}
        {isLive(project.github) ? (
          <a
            className="at-btn at-btn--small at-btn--ghost"
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            Source
          </a>
        ) : null}
      </div>
    </article>
  );
};

const Projects = () => {
  const [active, setActive] = useState('all');
  const visible = useMemo(() => filterProjects(active), [active]);

  return (
    <div className="at-page" style={{ textAlign: 'center' }}>
      <div className="pv-container">
        <p className="at-eyebrow">The reef</p>
        <h1 className="at-title" style={{ margin: '1.25rem auto', fontSize: 'clamp(2.2rem,6vw,4.4rem)' }}>
          Seven <strong>pods</strong>
        </h1>
        <p className="at-lede" style={{ margin: '0 auto' }}>
          Each one built, launched, and still holding air.
        </p>

        <div
          role="group"
          aria-label="Filter projects"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem',
            justifyContent: 'center',
            marginTop: '2.25rem',
          }}
        >
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`at-btn at-btn--small${active === category.id ? '' : ' at-btn--ghost'}`}
              aria-pressed={active === category.id}
              onClick={() => setActive(category.id)}
            >
              {category.label}
            </button>
          ))}
        </div>

        <p className="pv-visually-hidden" role="status" aria-live="polite">
          {visible.length} projects shown
        </p>

        <div className="at-pods">
          {visible.map((project) => (
            <Pod key={project.id} project={project} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Projects;
