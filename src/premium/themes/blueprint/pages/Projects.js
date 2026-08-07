import React, { useMemo, useState } from 'react';
import { categories, filterProjects, isLive } from '../../../data';
import { useTilt } from '../../../engine/interactions';

/** Each project is an elevation drawing on its own sheet. */
const Elevation = ({ project, index }) => {
  const tiltRef = useTilt({ max: 8, scale: 1.02, glare: false, perspective: 1200 });

  return (
    <article ref={tiltRef} className="bp-sheet bp-elev pv-tilt">
      <div className="bp-elev__view">
        <span className="bp-elev__dim pv-depth-3">
          <span>{project.year}</span>
        </span>
        <img src={project.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
      </div>

      <div className="bp-sheet__body">
        <h3 className="bp-elev__title pv-depth-2">{project.title}</h3>
        <p className="bp-elev__desc">{project.blurb}</p>

        <ul className="bp-specs pv-depth-1">
          {project.tech.map((tech) => (
            <li key={tech} className="bp-spec">
              {tech}
            </li>
          ))}
        </ul>

        <div
          className="pv-depth-3"
          style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '1.1rem' }}
        >
          {isLive(project.demo) ? (
            <a
              className="bp-btn bp-btn--small"
              href={project.demo}
              target={project.demo.startsWith('http') ? '_blank' : undefined}
              rel={project.demo.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              As built
            </a>
          ) : (
            <span className="bp-btn bp-btn--small" aria-disabled="true">
              Not issued
            </span>
          )}
          {isLive(project.github) ? (
            <a
              className="bp-btn bp-btn--small bp-btn--rev"
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              Details
            </a>
          ) : null}
        </div>
      </div>

      <div className="bp-sheet__block">
        <strong>A-2{String(index + 1).padStart(2, '0')}</strong>
        <span>{project.categoryLabel}</span>
        <span>Rev A</span>
      </div>
    </article>
  );
};

const Projects = () => {
  const [active, setActive] = useState('all');
  const visible = useMemo(() => filterProjects(active), [active]);

  return (
    <div className="bp-page">
      <div className="pv-container">
        <p className="bp-label">Sheet A-201 · Elevations</p>
        <h1 className="bp-title" style={{ margin: '1.25rem 0', fontSize: 'clamp(2rem,6vw,4rem)' }}>
          Seven <em>structures</em>
        </h1>
        <p className="bp-body">
          Each one detailed, issued and built. Filter by discipline.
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
              className={`bp-btn bp-btn--small${active === category.id ? ' bp-btn--rev' : ''}`}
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

        <div className="bp-grid">
          {visible.map((project, index) => (
            <Elevation key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Projects;
