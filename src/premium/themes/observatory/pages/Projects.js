import React, { useMemo, useState } from 'react';
import { categories, filterProjects, isLive } from '../../../data';
import { useReveal, useTilt } from '../../../engine/interactions';

/**
 * Every project is a world.
 *
 * The card is a sphere with its own ring and terminator shadow rather than a
 * rectangle — the same seven projects the Cyberpunk theme shows as holographic
 * panels, presented as an entirely different object.
 */
const Planet = ({ project }) => {
  const [ref, visible] = useReveal();
  // Tilt is applied to the sphere, not to <article> — the article already owns
  // an inline reveal transform, and useTilt writes style.transform every frame,
  // so putting both on one node means the reveal is clobbered on first hover.
  const tiltRef = useTilt({ max: 16, scale: 1.06, glare: true, perspective: 700 });

  return (
    <article
      ref={ref}
      className="ob-planet"
      style={{
        '--ob-tint': project.accent,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(2rem)',
        transition: 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* The orb wrapper is the tilt target and never clips, so the ring can
          orbit outside the sphere. The circular mask lives one level in on
          __body — putting it on the tilt target would both clip the ring away
          and flatten preserve-3d. */}
      <div ref={tiltRef} className="ob-planet__orb pv-tilt">
        <div className="ob-planet__body">
          <img src={project.image} alt="" loading="lazy" decoding="async" width="400" height="400" />
          <span className="pv-glare" aria-hidden="true" />
        </div>
        <span className="ob-planet__ring" aria-hidden="true" />
      </div>

      <p className="ob-meta">{project.categoryLabel}</p>
      <h3 className="ob-planet__name">{project.title}</h3>
      <p className="ob-planet__desc">{project.blurb}</p>

      <ul className="ob-planet__tags">
        {project.tech.map((tech) => (
          <li key={tech} className="ob-tag">
            {tech}
          </li>
        ))}
      </ul>

      <div className="ob-planet__links">
        {isLive(project.demo) ? (
          <a
            className="ob-btn ob-btn--small"
            href={project.demo}
            target={project.demo.startsWith('http') ? '_blank' : undefined}
            rel={project.demo.startsWith('http') ? 'noopener noreferrer' : undefined}
          >
            Visit
          </a>
        ) : (
          <span className="ob-btn ob-btn--small ob-btn--ghost" aria-disabled="true">
            Uncharted
          </span>
        )}

        {isLive(project.github) ? (
          <a
            className="ob-btn ob-btn--small ob-btn--ghost"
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
    <div className="ob-page">
      <div className="pv-container">
        <p className="ob-eyebrow">Catalogue</p>
        <h1 className="ob-title" style={{ margin: '1.25rem auto 1.5rem', fontSize: 'clamp(2.4rem,7vw,5rem)' }}>
          Seven <em>worlds</em>
        </h1>
        <p className="ob-lede" style={{ margin: '0 auto' }}>
          Each one built, launched and still in orbit. Filter by the discipline that put it
          there.
        </p>

        <div
          role="group"
          aria-label="Filter projects"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem',
            justifyContent: 'center',
            marginTop: '2.5rem',
          }}
        >
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`ob-btn ob-btn--small${active === category.id ? '' : ' ob-btn--ghost'}`}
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

        <div className="ob-orbit-grid">
          {visible.map((project) => (
            <Planet key={project.id} project={project} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Projects;
