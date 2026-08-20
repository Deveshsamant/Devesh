import { useCallback, useEffect } from 'react';
import React from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Pieces the pages share with the shell.
 *
 * These live here rather than in ModernistSite.js because ModernistSite imports
 * every page and every page needs useReveal — putting them in the same file
 * makes the graph circular, which happens to work today only because nothing
 * reads the bindings at module-evaluation time. Not worth relying on.
 */

/**
 * Scroll reveal.
 *
 * The design assigns inline opacity/transform to every [data-reveal] and drives
 * them with one IntersectionObserver. Same idea, but the transition lives in
 * CSS (.m-reveal / .is-in) so it can be disabled by prefers-reduced-motion
 * without JavaScript having to know about it.
 */
export const useReveal = (deps = []) => {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('.m-reveal:not(.is-in)'));
    if (nodes.length === 0) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      nodes.forEach((n) => n.classList.add('is-in'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          // Stagger within a row, as the design does, without a timer per node.
          const index = nodes.indexOf(entry.target);
          entry.target.style.transitionDelay = `${(index % 6) * 0.06}s`;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15 }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
    // `deps` is the caller's array by design — the pages pass what should
    // re-run the sweep (e.g. the active project filter).
  }, deps);
};

/**
 * Running band. The duplicated span is the seam-free loop — the second copy
 * scrolls in exactly as the first leaves, so the track never shows a gap.
 */
export const Marquee = () => (
  <div className="m-marquee" aria-hidden="true">
    <div className="m-marquee__track">
      <span>Code — Create — Innovate — Machine Learning — Web — Android — Code — Create — Innovate — Machine Learning — Web — Android —</span>
      <span>Code — Create — Innovate — Machine Learning — Web — Android — Code — Create — Innovate — Machine Learning — Web — Android —</span>
    </div>
  </div>
);

/** Navigate without leaving the Modernist shell. */
export const useGo = () => {
  const navigate = useNavigate();
  return useCallback((path) => navigate(path), [navigate]);
};
