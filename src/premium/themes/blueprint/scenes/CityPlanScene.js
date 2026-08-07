import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useQuality } from '../../../context/PremiumContext';
import { getPointer } from '../../../engine/usePointer';

/**
 * Wireframe massing model.
 *
 * Buildings are drawn as edges only, never surfaces — this is a drawing, not a
 * render. THREE.LineSegments over an EdgesGeometry gives clean single-pixel
 * lines; a wireframe material on a box would draw the triangulation diagonals
 * too, which no draughtsman would ever include.
 *
 * Blocks extrude upward as they enter view, so scrolling the page constructs
 * the city.
 */

const mulberry32 = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/**
 * One block. `raise` is 0-1 progress; the mesh scales on Y from its base, which
 * is why the group is offset by half the height rather than the mesh centred.
 */
const Block = ({ config, raise }) => {
  const groupRef = useRef();
  const quality = useQuality();
  const current = useRef(0);

  // EdgesGeometry is built once per block size and shared between the line
  // pass and the faint fill pass.
  const geometry = useMemo(() => new THREE.BoxGeometry(config.w, config.h, config.d), [config]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry), [geometry]);

  React.useEffect(
    () => () => {
      geometry.dispose();
      edges.dispose();
    },
    [geometry, edges]
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    // Ease toward the target height rather than snapping, so scrolling reads
    // as construction rather than popping.
    current.current += (raise - current.current) * Math.min(1, delta * 2.2);
    const s = Math.max(0.001, current.current);
    groupRef.current.scale.y = s;
    groupRef.current.position.y = (config.h * s) / 2;
  });

  return (
    <group ref={groupRef} position={[config.x, 0, config.z]}>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#9fd4ff" transparent opacity={0.85} />
      </lineSegments>
      {/* A barely-there fill so overlapping blocks still occlude each other
          enough to read as solid volumes. */}
      <mesh geometry={geometry}>
        <meshBasicMaterial color="#0a2f5c" transparent opacity={0.55} />
      </mesh>
    </group>
  );
};

/** The drafting grid the model sits on. */
const Grid = ({ detail }) => {
  const divisions = Math.max(20, Math.round(60 * detail));
  return (
    <>
      <gridHelper args={[120, divisions, '#2f6ea8', '#1a4677']} position={[0, 0.01, 0]} />
      {/* Heavier setting-out axes, as on a real site plan. */}
      <gridHelper args={[120, 4, '#7fc4ff', '#7fc4ff']} position={[0, 0.02, 0]} />
    </>
  );
};

/** Datum lines: the horizontal reference planes on an elevation drawing. */
const Datums = () => {
  const levels = [6, 12, 18, 24];
  return (
    <group>
      {levels.map((y) => (
        <lineSegments key={y} position={[0, y, 0]}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[new Float32Array([-45, 0, 0, 45, 0, 0]), 3]}
            />
          </bufferGeometry>
          <lineDashedMaterial color="#4a90d9" dashSize={1.2} gapSize={0.8} transparent opacity={0.3} />
        </lineSegments>
      ))}
    </group>
  );
};

/** Camera orbits slowly and answers the pointer, like turning a physical model. */
const Rig = () => {
  const quality = useQuality();

  useFrame((state, delta) => {
    const pointer = getPointer();
    const { camera } = state;
    const t = state.clock.elapsedTime * quality.animationSpeed;
    const ease = Math.min(1, delta * 1.1);

    // A slow constant orbit plus pointer offset.
    const angle = t * 0.045 + pointer.x * 0.5;
    const radius = 52;
    camera.position.x += (Math.sin(angle) * radius - camera.position.x) * ease;
    camera.position.z += (Math.cos(angle) * radius - camera.position.z) * ease;
    camera.position.y += (26 - pointer.y * 8 - camera.position.y) * ease;
    camera.lookAt(0, 7, 0);
    camera.rotation.z = 0;
  });

  return null;
};

/**
 * Scroll-driven construction.
 *
 * Reads scroll position directly in useFrame rather than through a scroll
 * listener + state, so building heights update on the render loop without
 * causing a React render per scroll event.
 */
const CityPlan = ({ blocks }) => {
  const [raises, setRaises] = React.useState(() => blocks.map(() => 0));
  const lastBucket = useRef(-1);

  useFrame(() => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, doc.scrollTop / max) : 1;

    // Quantise to 24 buckets: enough that construction looks continuous, few
    // enough that React re-renders at most 24 times over the whole page.
    const bucket = Math.round(progress * 24);
    if (bucket !== lastBucket.current) {
      lastBucket.current = bucket;
      const p = bucket / 24;
      setRaises(
        blocks.map((block) => {
          // Each block starts rising at its own threshold and completes over
          // a window, so the skyline builds outward rather than all at once.
          const start = block.order * 0.55;
          return Math.min(1, Math.max(0, (p - start) / 0.45));
        })
      );
    }
  });

  return (
    <>
      {blocks.map((block, index) => (
        <Block key={index} config={block} raise={Math.max(0.06, raises[index])} />
      ))}
    </>
  );
};

const CityPlanScene = () => {
  const quality = useQuality();

  const blocks = useMemo(() => {
    const random = mulberry32(1848);
    const count = quality.tier === 'low' ? 14 : quality.tier === 'medium' ? 26 : 40;
    const items = [];

    for (let i = 0; i < count; i += 1) {
      // Blocks laid out on a loose orthogonal street grid, as a plan would be.
      const gx = Math.round((random() - 0.5) * 6) * 9;
      const gz = Math.round((random() - 0.5) * 6) * 9;
      const distance = Math.hypot(gx, gz);
      items.push({
        x: gx + (random() - 0.5) * 2.5,
        z: gz + (random() - 0.5) * 2.5,
        w: 3.5 + random() * 3.5,
        d: 3.5 + random() * 3.5,
        // Taller toward the centre, as in any real downtown.
        h: (5 + random() * 26) * Math.max(0.3, 1 - distance / 70),
        order: random(),
      });
    }
    return items;
  }, [quality.tier]);

  return (
    <>
      <color attach="background" args={['#061d38']} />
      <fog attach="fog" args={['#061d38', 45, 110]} />
      <Rig />
      <ambientLight intensity={1} />
      <Grid detail={quality.geometryDetail} />
      {quality.tier !== 'low' && <Datums />}
      <CityPlan blocks={blocks} />
    </>
  );
};

export default CityPlanScene;
