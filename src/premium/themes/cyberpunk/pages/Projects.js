import React, { useMemo, useState } from 'react';
import { categories, filterProjects, isLive } from '../../../data';
import { useTilt } from '../../../engine/interactions';

/**
 * Build registry.
 *
 * Filtering is plain client-side state over seven items — no virtualisation
 * needed at this size, and adding it would cost more than it saves.
 *
 * Links that are not yet published render as disabled buttons rather than
 * anchors to '#', matching the original's coming-soon behaviour but without
 * putting a dead link in the tab order.
 */

const ProjectCard = ({ project, index }) => {
  const tiltRef = useTilt({ max: 12, scale: 1.025, glare: true, perspective: 750 });

  return (
    <article ref={tiltRef} className="cp-window cp-project pv-tilt">
      <span className="pv-glare" aria-hidden="true" />
      <div className="cp-project__media">
        <img
          src={project.image}
          alt=""
          loading="lazy"
          decoding="async"
          width="640"
          height="400"
        />
        <span className="cp-project__index pv-depth-2" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="cp-project__cat pv-depth-3">{project.categoryLabel}</span>
      </div>

      <div className="cp-project__body">
        <h3 className="cp-project__title pv-depth-2">{project.title}</h3>
        <p className="cp-project__desc">{project.description}</p>

        <ul className="cp-project__tech pv-depth-1">
          {project.tech.map((tech) => (
            <li key={tech} className="cp-tag">
              {tech}
            </li>
          ))}
        </ul>

        <ul className="cp-project__tech" aria-label="Highlights">
          {project.stats.map((stat) => (
            <li key={stat.text} className="cp-tag" style={{ borderStyle: 'dashed' }}>
              <i className={stat.icon} aria-hidden="true" /> {stat.text}
            </li>
          ))}
        </ul>

        <div className="cp-project__actions pv-depth-3">
          {isLive(project.github) ? (
            <a
              className="cp-project__action"
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              Source
            </a>
          ) : (
            <span className="cp-project__action" aria-disabled="true">
              Classified
            </span>
          )}

          {isLive(project.demo) ? (
            <a
              className="cp-project__action"
              href={project.demo}
              target={project.demo.startsWith('http') ? '_blank' : undefined}
              rel={project.demo.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              Launch
            </a>
          ) : (
            <span className="cp-project__action" aria-disabled="true">
              Offline
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

const Projects = () => {
  const [active, setActive] = useState('all');
  const visible = useMemo(() => filterProjects(active), [active]);

  return (
    <div className="cp-page">
      <div className="pv-container">
        <p className="cp-eyebrow">Registry</p>
        <h1 className="cp-title" style={{ margin: '1rem 0 1.5rem', fontSize: 'clamp(2rem,6vw,4rem)' }}>
          <span className="cp-glitch" data-text="Builds">
            Builds
          </span>
        </h1>
        <p className="cp-body" style={{ marginBottom: '2.5rem' }}>
          Seven shipped systems spanning machine learning, desktop tooling and mobile. Filter
          by discipline or browse the full registry.
        </p>

        <div className="cp-filters" role="group" aria-label="Filter projects by category">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`cp-filter${active === category.id ? ' is-active' : ''}`}
              aria-pressed={active === category.id}
              onClick={() => setActive(category.id)}
            >
              {category.label}
            </button>
          ))}
        </div>

        {/* aria-live so filtering announces the new count to screen readers. */}
        <p className="pv-visually-hidden" role="status" aria-live="polite">
          {visible.length} projects shown
        </p>

        <div className="cp-grid cp-grid--cards">
          {visible.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Projects;
