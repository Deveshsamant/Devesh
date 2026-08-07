import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useQuality } from '../context/PremiumContext';

/**
 * Gatekeeper for every 3D scene in the premium module.
 *
 * Three things happen here, and each one is load-bearing for the performance
 * targets:
 *
 *  1. three.js and react-three-fiber are behind a dynamic import, so a visitor
 *     in Regular mode — or on a device without WebGL — never downloads them.
 *  2. The canvas does not mount until it is actually near the viewport, and it
 *     unmounts when scrolled well away. A page with four scenes would otherwise
 *     run four render loops competing for the same GPU.
 *  3. The render loop pauses when the tab is hidden or the element leaves the
 *     viewport, which is the single biggest win for battery and for TBT.
 *
 * `fallback` renders in place of the canvas whenever 3D is unavailable, so
 * every theme still looks finished with WebGL disabled.
 */
const CanvasStage = lazy(() => import(/* webpackChunkName: "pt-canvas" */ './CanvasStage'));

const SceneHost = ({
  children,
  fallback = null,
  className,
  style,
  camera,
  shadows,
  alpha,
  /** Distance outside the viewport at which to start mounting. */
  rootMargin = '200px',
  /** Keep the canvas mounted once created — for scenes that are expensive to rebuild. */
  persist = false,
  onCreated,
}) => {
  const quality = useQuality();
  const hostRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [everVisible, setEverVisible] = useState(false);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return undefined;

    // No IntersectionObserver (very old browsers): mount eagerly rather than
    // never showing the scene at all.
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      setEverVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setEverVisible(true);
      },
      { rootMargin, threshold: 0 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin]);

  // Pause the loop when the tab is backgrounded. requestAnimationFrame already
  // throttles, but R3F's demand frameloop stops scheduling entirely.
  const [tabActive, setTabActive] = useState(
    typeof document === 'undefined' ? true : !document.hidden
  );
  useEffect(() => {
    const sync = () => setTabActive(!document.hidden);
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  const shouldRender = quality.webgl && (persist ? everVisible : visible);
  const frameloop = visible && tabActive ? 'always' : 'demand';

  return (
    <div ref={hostRef} className={className} style={style} aria-hidden="true">
      {shouldRender ? (
        <Suspense fallback={fallback}>
          <CanvasStage
            camera={camera}
            shadows={shadows}
            alpha={alpha}
            frameloop={frameloop}
            onCreated={onCreated}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          >
            {children}
          </CanvasStage>
        </Suspense>
      ) : (
        fallback
      )}
    </div>
  );
};

export default SceneHost;
