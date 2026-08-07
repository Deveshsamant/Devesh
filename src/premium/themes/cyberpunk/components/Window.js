import React from 'react';
import { useTilt } from '../../../engine/interactions';

/**
 * The theme's fundamental container: a chrome-less OS window.
 *
 * Everything on every page is one of these — projects, skills, the contact
 * form, the 404. That repetition is the point: the site is meant to read as a
 * single desktop environment rather than a set of pages.
 *
 * `id` is the fake process identifier in the title bar. It is decorative, so it
 * is aria-hidden; the real heading is whatever the caller puts in `title`.
 */
const Window = ({ title, id, children, className = '', tilt = false, as: Tag = 'section', ...rest }) => {
  const tiltRef = useTilt({ max: 5, scale: 1.01, glare: false });

  return (
    <Tag ref={tilt ? tiltRef : undefined} className={`cp-window ${className}`.trim()} {...rest}>
      {title && (
        <header className="cp-window__bar">
          <span className="cp-window__dot" aria-hidden="true" />
          <span>{title}</span>
          {id && (
            <span className="cp-window__id" aria-hidden="true">
              {id}
            </span>
          )}
        </header>
      )}
      <div className="cp-window__body">{children}</div>
    </Tag>
  );
};

export default Window;
