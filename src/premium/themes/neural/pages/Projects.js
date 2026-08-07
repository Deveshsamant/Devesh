import React, { useMemo, useState } from 'react';
import { categories, filterProjects, isLive } from '../../../data';
import { useTilt } from '../../../engine/interactions';

/** Each project is a memory node in the graph. */
const MemoryNode = ({ project }) => {
  const tiltRef = useTilt({ max: 12, scale: 1.03, glare: true, perspective: 850 });

  return (
    <article ref={tiltRef} className="nu-node pv-tilt">
      <span className="pv-glare" aria-hidden="true" />
      <div className="nu-node__media">
        <img src={project.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
      </div>

      <p className="nu-meta">
        {project.categoryLabel} · {project.year}
      </p>
      <h3 className="nu-node__title pv-depth-2">{project.title}</h3>
      <p className="nu-node__desc">{project.blurb}</p>

      <ul className="nu-chips pv-depth-1">
        {project.tech.map((tech) => (
          <li key={tech} className="nu-chip">
            {tech}
          </li>
        ))}
      </ul>

      <div
        className="pv-depth-3"
        style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1.1rem' }}
      >
        {isLive(project.demo) ? (
          <a
            className="nu-btn nu-btn--small"
            href={project.demo}
            target={project.demo.startsWith('http') ? '_blank' : undefined}
            rel={project.demo.startsWith('http') ? 'noopener noreferrer' : undefined}
          >
            Activate
          </a>
        ) : (
          <span className="nu-btn nu-btn--small" aria-disabled="true">
            Dormant
          </span>
        )}
        {isLive(project.github) ? (
          <a
            className="nu-btn nu-btn--small nu-btn--ghost"
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            Weights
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
    <div className="nu-page">
      <p className="nu-tag">Memory</p>
      <h1 className="nu-title" style={{ margin: '1.25rem 0', fontSize: 'clamp(2.2rem,6vw,4.4rem)' }}>
        Seven <strong>nodes</strong>
      </h1>
      <p className="nu-lede">
        Each one stored, indexed and retrievable. Filter by embedding class.
      </p>

      <div
        role="group"
        aria-label="Filter projects"
        style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '2rem' }}
      >
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`nu-btn nu-btn--small${active === category.id ? '' : ' nu-btn--ghost'}`}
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

      <div className="nu-grid">
        {visible.map((project) => (
          <MemoryNode key={project.id} project={project} />
        ))}
      </div>
    </div>
  );
};

export default Projects;
