import React, { useMemo, useState } from 'react';
import { categories, filterProjects, isLive } from '../../../data';
import { useTilt } from '../../../engine/interactions';

/**
 * Work, on floating glass.
 *
 * Shallower tilt than the other themes on purpose — spatial UI moves with
 * restraint, and a 15-degree swing would look like a gaming card, not a
 * window. The depth separation does the work instead.
 */
const Card = ({ project }) => {
  const tiltRef = useTilt({ max: 7, scale: 1.02, glare: true, perspective: 1100 });

  return (
    <article ref={tiltRef} className="vp-glass vp-card pv-tilt">
      <span className="pv-glare" aria-hidden="true" />
      <div className="vp-card__media">
        <img src={project.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
      </div>

      <div className="vp-card__body">
        <p className="vp-meta">
          {project.categoryLabel} · {project.year}
        </p>
        <h3 className="vp-card__title pv-depth-2">{project.title}</h3>
        <p className="vp-card__desc">{project.blurb}</p>

        <ul className="vp-pills pv-depth-1">
          {project.tech.map((tech) => (
            <li key={tech} className="vp-pill">
              {tech}
            </li>
          ))}
        </ul>

        <div className="vp-card__actions pv-depth-3">
          {isLive(project.demo) ? (
            <a
              className="vp-btn vp-btn--small vp-btn--primary"
              href={project.demo}
              target={project.demo.startsWith('http') ? '_blank' : undefined}
              rel={project.demo.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              Open
            </a>
          ) : (
            <span className="vp-btn vp-btn--small" aria-disabled="true">
              Private
            </span>
          )}
          {isLive(project.github) ? (
            <a
              className="vp-btn vp-btn--small"
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              Code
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
    <div className="vp-page">
      <div className="pv-container">
        <p className="vp-eyebrow">Work</p>
        <h1 className="vp-title" style={{ marginTop: '0.75rem', fontSize: 'clamp(2.2rem,6vw,4rem)' }}>
          Things I&rsquo;ve <em>built</em>
        </h1>
        <p className="vp-lede" style={{ marginTop: '1.25rem' }}>
          Seven projects across machine learning, web and mobile.
        </p>

        <div
          role="group"
          aria-label="Filter projects"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '2rem' }}
        >
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`vp-btn vp-btn--small${active === category.id ? ' vp-btn--primary' : ''}`}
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

        <div className="vp-grid">
          {visible.map((project) => (
            <Card key={project.id} project={project} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Projects;
