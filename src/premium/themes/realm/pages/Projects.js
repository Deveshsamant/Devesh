import React, { useMemo, useState } from 'react';
import { categories, filterProjects, isLive } from '../../../data';
import { useTilt } from '../../../engine/interactions';

/** Projects as treasure chests, graded by rarity. */
const RARITY = {
  ml: 'Legendary',
  ai: 'Mythic',
  web: 'Rare',
  mobile: 'Epic',
};

/**
 * A chest lifts its lid toward you.
 *
 * The tilt is anchored low (a long perspective with a modest angle) so the
 * card reads as a heavy object hinging open rather than a weightless panel
 * spinning — consistent with buttons in this theme, which press down.
 */
const Chest = ({ project }) => {
  const tiltRef = useTilt({ max: 9, scale: 1.03, glare: true, perspective: 1000 });

  return (
    <article
      ref={tiltRef}
      className="rl-scroll rl-chest pv-tilt"
      style={{ '--rl-rarity': project.accent }}
    >
      <span className="pv-glare" aria-hidden="true" />
      <div className="rl-chest__lid">
        <img src={project.image} alt="" loading="lazy" decoding="async" width="640" height="400" />
        <span className="rl-chest__rarity pv-depth-3">{RARITY[project.category] || 'Rare'}</span>
      </div>

      <div className="rl-chest__body">
        <p className="rl-meta">
          {project.categoryLabel} · {project.year}
        </p>
        <h3 className="rl-chest__title pv-depth-2">{project.title}</h3>
        <p className="rl-chest__desc">{project.blurb}</p>

        <ul className="rl-loot pv-depth-1">
          {project.tech.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>

        <div
          className="pv-depth-3"
          style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem', flexWrap: 'wrap' }}
        >
          {isLive(project.demo) ? (
            <a
              className="rl-btn rl-btn--small rl-btn--gold"
              href={project.demo}
              target={project.demo.startsWith('http') ? '_blank' : undefined}
              rel={project.demo.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              Claim
            </a>
          ) : (
            <span className="rl-btn rl-btn--small" aria-disabled="true">
              Sealed
            </span>
          )}
          {isLive(project.github) ? (
            <a
              className="rl-btn rl-btn--small"
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              Inspect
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
    <div className="rl-page">
      <p className="rl-eyebrow">The treasure vault</p>
      <h1 className="rl-title" style={{ margin: '1.2rem 0 1.2rem', fontSize: 'clamp(2.2rem,6vw,4.2rem)' }}>
        Seven <em>chests</em>
      </h1>
      <p className="rl-lede">
        Each one opened, emptied and shipped. Sort by the craft that forged it.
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
            className={`rl-btn rl-btn--small${active === category.id ? ' rl-btn--gold' : ' rl-btn--ghost'}`}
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

      <div className="rl-grid">
        {visible.map((project) => (
          <Chest key={project.id} project={project} />
        ))}
      </div>
    </div>
  );
};

export default Projects;
