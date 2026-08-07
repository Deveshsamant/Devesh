import React, { useMemo, useState } from 'react';
import { categories, filterProjects, isLive } from '../../../data';
import { useTilt } from '../../../engine/interactions';

/**
 * Systems registry — each project is an acquired target.
 *
 * The HUD tilts hard and fast: this is the widest swing in the set, matching
 * a display that snaps to whatever it is tracking rather than easing to it.
 */
const Card = ({ project, index }) => {
  const tiltRef = useTilt({ max: 14, scale: 1.025, glare: true, perspective: 700 });

  return (
    <article ref={tiltRef} className="jv-panel jv-card pv-tilt">
      <span className="pv-glare" aria-hidden="true" />
      <div className="jv-card__media">
        <img src={project.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
        <span className="jv-card__lock pv-depth-3" aria-hidden="true">
          TGT-{String(index + 1).padStart(3, '0')} · LOCKED
        </span>
      </div>

      <div className="jv-card__body">
        <p className="jv-mono">
          {project.categoryLabel} · {project.year}
        </p>
        <h3 className="jv-card__title pv-depth-2">{project.title}</h3>
        <p className="jv-card__desc">{project.description}</p>

        <ul className="jv-tags pv-depth-1">
          {project.tech.map((tech) => (
            <li key={tech} className="jv-tag">
              {tech}
            </li>
          ))}
        </ul>

        <div className="jv-card__actions pv-depth-3">
          {isLive(project.demo) ? (
            <a
              className="jv-btn jv-btn--small"
              href={project.demo}
              target={project.demo.startsWith('http') ? '_blank' : undefined}
              rel={project.demo.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              Engage
            </a>
          ) : (
            <span className="jv-btn jv-btn--small" aria-disabled="true">
              Offline
            </span>
          )}
          {isLive(project.github) ? (
            <a
              className="jv-btn jv-btn--small jv-btn--gold"
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              Schematics
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
};

const Projects = () => {
  const [active, setActive] = useState('all');
  const visible = useMemo(() => filterProjects(active), [active]);

  return (
    <div className="jv-page">
      <div className="pv-container">
        <p className="jv-eyebrow">Systems registry</p>
        <h1 className="jv-title" style={{ marginTop: '1rem', fontSize: 'clamp(2rem,6vw,4rem)' }}>
          <strong>Builds</strong>
        </h1>
        <p className="jv-body" style={{ marginTop: '1.25rem' }}>
          Seven systems, all shipped. Filter by classification.
        </p>

        <div
          role="group"
          aria-label="Filter projects"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '2rem' }}
        >
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`jv-btn jv-btn--small${active === category.id ? ' jv-btn--gold' : ''}`}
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

        <div className="jv-grid">
          {visible.map((project, index) => (
            <Card key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Projects;
