import React, { useMemo, useState } from 'react';
import { categories, filterProjects, isLive } from '../../../data';

/**
 * Loadout screen.
 *
 * Projects as rarity-graded cards: the top bar and hover glow take the
 * project's own accent, the way a game grades gear by tier.
 */
const Card = ({ project }) => (
  <article className="lb-card" style={{ '--lb-rarity': project.accent }}>
    <div className="lb-card__media">
      <img src={project.image} alt="" loading="lazy" decoding="async" width="640" height="360" />
      <span className="lb-card__badge">{project.categoryLabel}</span>
      <span className="lb-card__year" aria-hidden="true">
        {project.year}
      </span>
    </div>

    <div className="lb-card__body">
      <h3 className="lb-card__title">{project.title}</h3>
      <p className="lb-card__desc">{project.blurb}</p>

      <ul className="lb-chips">
        {project.tech.map((tech) => (
          <li key={tech} className="lb-chip">
            {tech}
          </li>
        ))}
      </ul>

      <ul className="lb-chips">
        {project.stats.map((stat) => (
          <li key={stat.text} className="lb-chip" style={{ borderColor: project.accent }}>
            {stat.text}
          </li>
        ))}
      </ul>

      <div className="lb-card__actions">
        {isLive(project.demo) ? (
          <a
            className="lb-btn lb-btn--small lb-btn--primary"
            href={project.demo}
            target={project.demo.startsWith('http') ? '_blank' : undefined}
            rel={project.demo.startsWith('http') ? 'noopener noreferrer' : undefined}
          >
            <span>Deploy</span>
          </a>
        ) : (
          <span className="lb-btn lb-btn--small" aria-disabled="true">
            <span>Locked</span>
          </span>
        )}

        {isLive(project.github) ? (
          <a
            className="lb-btn lb-btn--small"
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Source</span>
          </a>
        ) : null}
      </div>
    </div>
  </article>
);

const Projects = () => {
  const [active, setActive] = useState('all');
  const visible = useMemo(() => filterProjects(active), [active]);

  return (
    <div className="lb-page">
      <span className="lb-eyebrow">
        <span>Loadout</span>
      </span>

      <h1 className="lb-title" style={{ margin: '1.25rem 0 1rem', fontSize: 'clamp(2.5rem,8vw,6rem)' }}>
        Equipped
      </h1>

      <p className="lb-body">
        Seven shipped builds. Filter by class, or run the full inventory.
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
            className={`lb-btn lb-btn--small${active === category.id ? ' lb-btn--primary' : ''}`}
            aria-pressed={active === category.id}
            onClick={() => setActive(category.id)}
          >
            <span>{category.label}</span>
          </button>
        ))}
      </div>

      <p className="pv-visually-hidden" role="status" aria-live="polite">
        {visible.length} projects shown
      </p>

      <div className="lb-grid">
        {visible.map((project) => (
          <Card key={project.id} project={project} />
        ))}
      </div>
    </div>
  );
};

export default Projects;
