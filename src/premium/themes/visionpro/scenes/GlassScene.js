import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { useQuality } from '../../../context/PremiumContext';
import { getPointer } from '../../../engine/usePointer';

/**
 * Floating spatial glass.
 *
 * The look depends entirely on what the glass reflects, so the environment is
 * built from drei Lightformers rather than an HDR preset. `Environment preset`
 * fetches a multi-megabyte .hdr from a CDN — an external request that would
 * blow the LCP budget, fail offline, and add a third-party origin to a site
 * that currently has none. Lightformers are just emissive quads rendered to a
 * small cube target: no network, and we get to place the highlights exactly
 * where the composition wants them.
 */

/** Rounded-rectangle extrusion — visionOS windows have no hard corners. */
const createSlabGeometry = (width, height, radius, depth) => {
  const shape = new THREE.Shape();
  const w = width / 2;
  const h = height / 2;
  const r = Math.min(radius, w, h);

  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geometry.center();
  return geometry;
};

const SLABS = [
  { position: [-3.4, 0.9, -1.2], rotation: [0, 0.42, -0.05], size: [3.2, 2.1], tint: '#9ec5ff', drift: 0.5 },
  { position: [3.1, -0.4, -0.6], rotation: [0, -0.38, 0.04], size: [2.6, 3.2], tint: '#ffc9e0', drift: 0.75 },
  { position: [0.4, 1.9, -3.4], rotation: [0.06, 0.1, 0.02], size: [4.2, 2.4], tint: '#c9b8ff', drift: 0.35 },
  { position: [-1.6, -2.1, -2.2], rotation: [-0.08, 0.22, 0.06], size: [2.4, 1.6], tint: '#a8f0e0', drift: 0.62 },
];

const Slab = ({ config, index, transmission }) => {
  const meshRef = useRef();
  const quality = useQuality();

  const geometry = useMemo(
    () => createSlabGeometry(config.size[0], config.size[1], 0.34, 0.12),
    [config.size]
  );

  React.useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime * quality.animationSpeed;
    const pointer = getPointer();

    // Slabs bob independently and lean toward the cursor. Parallax depth comes
    // from `drift`, so nearer panels react more than distant ones.
    meshRef.current.position.y =
      config.position[1] + Math.sin(t * 0.4 + index * 1.7) * 0.16 * config.drift;
    meshRef.current.rotation.x = config.rotation[0] + pointer.y * 0.1 * config.drift;
    meshRef.current.rotation.y = config.rotation[1] + pointer.x * 0.16 * config.drift;
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      position={config.position}
      rotation={config.rotation}
      castShadow={quality.shadows}
    >
      {transmission ? (
        // Real refraction. `transmission` forces an extra scene render per
        // material, so it is high-tier only and the sample count stays at 1.
        <meshPhysicalMaterial
          color={config.tint}
          transmission={0.94}
          thickness={0.55}
          roughness={0.14}
          ior={1.42}
          clearcoat={1}
          clearcoatRoughness={0.12}
          transparent
          opacity={0.92}
          envMapIntensity={1.5}
          attenuationColor={config.tint}
          attenuationDistance={2.4}
        />
      ) : (
        // Frosted stand-in: same silhouette and highlights, no refraction pass.
        <meshPhysicalMaterial
          color={config.tint}
          roughness={0.28}
          metalness={0.05}
          clearcoat={0.8}
          clearcoatRoughness={0.25}
          transparent
          opacity={0.34}
          envMapIntensity={1.2}
        />
      )}
    </mesh>
  );
};

/** Soft orbs behind the glass — the colour the panels pick up and bend. */
const Orbs = () => {
  const groupRef = useRef();
  const quality = useQuality();

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime * quality.animationSpeed;
    groupRef.current.rotation.y = t * 0.05;
    groupRef.current.children.forEach((child, index) => {
      child.position.y = Math.sin(t * 0.3 + index * 2.1) * 0.9;
    });
  });

  return (
    <group ref={groupRef} position={[0, 0, -6]}>
      <mesh position={[-4, 0, 0]}>
        <sphereGeometry args={[2.2, 24, 24]} />
        <meshBasicMaterial color="#4a7dff" transparent opacity={0.5} />
      </mesh>
      <mesh position={[4.2, 0, -1.5]}>
        <sphereGeometry args={[2.6, 24, 24]} />
        <meshBasicMaterial color="#ff7ab8" transparent opacity={0.42} />
      </mesh>
      <mesh position={[0.5, 2, -3]}>
        <sphereGeometry args={[1.8, 24, 24]} />
        <meshBasicMaterial color="#8f6bff" transparent opacity={0.38} />
      </mesh>
    </group>
  );
};

const GlassScene = () => {
  const quality = useQuality();

  // Transmission is the single most expensive thing in this theme. It only
  // runs where reflections are on and the tier can absorb an extra pass.
  const transmission = quality.reflections && (quality.tier === 'high' || quality.tier === 'ultra');

  const slabs = quality.tier === 'low' ? SLABS.slice(0, 2) : SLABS;

  return (
    <>
      <color attach="background" args={['#0a0a12']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 6]} intensity={1.1} castShadow={quality.shadows} />

      <Orbs />
      {slabs.map((config, index) => (
        <Slab key={index} config={config} index={index} transmission={transmission} />
      ))}

      {/* Studio rig: a large soft key, two rim strips and a warm accent. This
          is what the glass edges catch, and it is the whole look. */}
      <Environment
        resolution={quality.envMapResolution || 64}
        frames={1}
        background={false}
      >
        <Lightformer intensity={2.2} position={[0, 4, -6]} scale={[12, 6, 1]} color="#ffffff" />
        <Lightformer intensity={1.6} position={[-6, 1, -2]} scale={[3, 8, 1]} color="#7aa8ff" />
        <Lightformer intensity={1.4} position={[6, -1, -2]} scale={[3, 8, 1]} color="#ff9ecb" />
        <Lightformer intensity={1.1} position={[0, -5, 2]} scale={[10, 3, 1]} color="#b79cff" />
      </Environment>
    </>
  );
};

export default GlassScene;
