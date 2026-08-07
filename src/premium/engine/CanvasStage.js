import React, { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, AdaptiveEvents, Preload } from '@react-three/drei';
import { useQuality } from '../context/PremiumContext';

/**
 * The one place a react-three-fiber <Canvas> is created.
 *
 * This module is only ever reached through SceneHost's dynamic import, which is
 * what keeps three.js (~600kB parsed) out of the main bundle. Nothing outside
 * the engine should import @react-three/* directly at module scope.
 *
 * Canvas settings are derived from the resolved quality object rather than
 * hard-coded, so Performance Mode genuinely changes what the GPU is asked to do
 * instead of just hiding DOM chrome.
 */
const CanvasStage = ({
  children,
  camera,
  className,
  style,
  frameloop = 'always',
  shadows: shadowsProp,
  alpha = true,
  onCreated,
  eventSource,
  eventPrefix,
}) => {
  const quality = useQuality();

  const gl = useMemo(
    () => ({
      antialias: quality.antialias,
      alpha,
      // `powerPreference` is a real hint on laptops with switchable graphics:
      // low-power keeps the integrated GPU active and the fans off.
      powerPreference: quality.tier === 'low' ? 'low-power' : 'high-performance',
      stencil: false,
      // Depth is needed by nearly every scene we render; dropping it breaks
      // occlusion, so it stays on even at low tier.
      depth: true,
      preserveDrawingBuffer: false,
      failIfMajorPerformanceCaveat: false,
    }),
    [quality.antialias, quality.tier, alpha]
  );

  const shadows = shadowsProp === undefined ? quality.shadows : shadowsProp && quality.shadows;

  return (
    <Canvas
      className={className}
      style={style}
      dpr={quality.dpr}
      gl={gl}
      shadows={shadows}
      frameloop={quality.reducedMotion ? 'demand' : frameloop}
      camera={camera}
      onCreated={onCreated}
      eventSource={eventSource}
      eventPrefix={eventPrefix}
      // Scenes are decorative; they must never steal the tab order or announce
      // themselves. Text content is always mirrored in real DOM elsewhere.
      aria-hidden="true"
      tabIndex={-1}
    >
      <Suspense fallback={null}>{children}</Suspense>
      {/* Drops resolution while the camera moves, restores it when still. */}
      <AdaptiveDpr pixelated={quality.tier === 'low'} />
      <AdaptiveEvents />
      <Preload all />
    </Canvas>
  );
};

export default CanvasStage;
