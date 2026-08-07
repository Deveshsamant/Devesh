import React, { useMemo, useState } from 'react';
import { categories, filterProjects, isLive } from '../../../data';
import { useTilt } from '../../../engine/interactions';

/** Build records, listed like directory entries. */
const Record = ({ project, index }) => {
  const tiltRef = useTilt({ max: 10, scale: 1.02, glare: true, perspective: 760 });

  return (
    <article ref={tiltRef} className="mx-rec pv-tilt">
      <span className="pv-glare" aria-hidden="true" />
      <div className="mx-rec__media">
        <img src={project.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
        <span className="mx-rec__tag pv-depth-3">
          {String(index + 1).padStart(2, '0')} · {project.category}
        </span>
      </div>

      <div className="mx-rec__body">
        <div className="mx-out__head">
          <h3 className="mx-out__title pv-depth-2">{project.title}</h3>
          <span className="mx-out__meta">{project.year}</span>
        </div>
        <p className="mx-rec__desc">{project.blurb}</p>

        <ul className="mx-flags pv-depth-1">
          {project.tech.map((tech) => (
            <li key={tech} className="mx-flag">
              {tech.toLowerCase().replace(/[.\s]/g, '')}
            </li>
          ))}
        </ul>

        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }} className="pv-depth-3">
          {isLive(project.demo) ? (
            <a
              className="mx-btn"
              href={project.demo}
              target={project.demo.startsWith('http') ? '_blank' : undefined}
              rel={project.demo.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              run
            </a>
          ) : (
            <span className="mx-btn" aria-disabled="true">
              locked
            </span>
          )}
          {isLive(project.github) ? (
            <a className="mx-btn" href={project.github} target="_blank" rel="noopener noreferrer">
              source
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
    <div className="mx-page">
      <div className="pv-container">
        <p className="mx-prompt">
          <span>ls -la builds/ {active !== 'all' ? `--filter=${active}` : ''}</span>
        </p>

        <h1 className="mx-title" style={{ margin: '1rem 0', fontSize: 'clamp(1.7rem,5vw,3.4rem)' }}>
          {visible.length} <em>records</em>
        </h1>

        <div
          role="group"
          aria-label="Filter projects"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '1.5rem' }}
        >
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className="mx-btn"
              aria-pressed={active === category.id}
              onClick={() => setActive(category.id)}
              style={
                active === category.id
                  ? { color: 'var(--pv-accent-contrast)', background: 'var(--pv-accent)' }
                  : undefined
              }
            >
              {category.id}
            </button>
          ))}
        </div>

        <p className="pv-visually-hidden" role="status" aria-live="polite">
          {visible.length} projects shown
        </p>

        <div className="mx-grid">
          {visible.map((project, index) => (
            <Record key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Projects;
