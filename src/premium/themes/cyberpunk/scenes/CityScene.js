import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useQuality } from '../../../context/PremiumContext';
import { getPointer } from '../../../engine/usePointer';

/**
 * The neon city under the Command Center.
 *
 * Built from two InstancedMeshes — towers and their emissive window bands —
 * rather than a few hundred separate meshes, because draw calls are the binding
 * constraint here, not triangles. A 220-tower skyline costs 3 draw calls.
 *
 * The cursor drives a coloured spotlight sweeping the rooftops, which is the
 * theme's "mouse controls lighting" promise; on touch devices it orbits on its
 * own so the scene never looks dead.
 */

const TOWER_BASE_COUNT = 220;
const GRID = 15;

/** Deterministic PRNG so the skyline is identical across reloads and tiers. */
const mulberry32 = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const Towers = ({ count, detail }) => {
  const towersRef = useRef();
  const bandsRef = useRef();

  // Layout is computed once. Instance matrices are static; only lighting and
  // the camera move, so there is no per-frame matrix work at all.
  const layout = useMemo(() => {
    const random = mulberry32(20990);
    const items = [];
    const spacing = 4.2;

    for (let x = -GRID; x <= GRID; x += 1) {
      for (let z = -GRID; z <= GRID; z += 1) {
        // Carve a canyon down the middle so the camera has somewhere to look.
        if (Math.abs(x) < 2) continue;
        if (items.length >= count) break;

        const jitterX = (random() - 0.5) * 1.4;
        const jitterZ = (random() - 0.5) * 1.4;
        const distance = Math.hypot(x, z);
        // Taller towers toward the centre reads as a downtown core.
        const height = (2 + random() * 14) * Math.max(0.35, 1 - distance / (GRID * 1.8)) + 1.5;
        const width = 1.4 + random() * 1.3;
        const depth = 1.4 + random() * 1.3;

        items.push({
          position: [x * spacing + jitterX, height / 2, z * spacing + jitterZ],
          scale: [width, height, depth],
          bandCount: Math.max(1, Math.floor(height / 2.2)),
          hue: random(),
        });
      }
    }
    return items;
  }, [count]);

  // Window bands: thin emissive slabs wrapped around each tower. Capped by the
  // geometry-detail budget so the low tier draws far fewer of them.
  const bands = useMemo(() => {
    const random = mulberry32(777);
    const result = [];
    const maxBands = Math.max(1, Math.round(3 * detail));
    layout.forEach((tower) => {
      const total = Math.min(tower.bandCount, maxBands);
      for (let i = 0; i < total; i += 1) {
        const t = (i + 1) / (total + 1);
        result.push({
          position: [tower.position[0], tower.scale[1] * t, tower.position[2]],
          scale: [tower.scale[0] * 1.02, 0.12, tower.scale[2] * 1.02],
          warm: random() > 0.65,
        });
      }
    });
    return result;
  }, [layout, detail]);

  // Instance matrices are written once, in a layout effect, so the first
  // painted frame already has the skyline in place rather than a pile of
  // unit cubes at the origin.
  React.useLayoutEffect(() => {
    const dummy = new THREE.Object3D();

    if (towersRef.current) {
      layout.forEach((tower, index) => {
        dummy.position.set(...tower.position);
        dummy.scale.set(...tower.scale);
        dummy.updateMatrix();
        towersRef.current.setMatrixAt(index, dummy.matrix);
      });
      towersRef.current.instanceMatrix.needsUpdate = true;
      towersRef.current.computeBoundingSphere();
    }

    if (bandsRef.current) {
      const color = new THREE.Color();
      bands.forEach((band, index) => {
        dummy.position.set(...band.position);
        dummy.scale.set(...band.scale);
        dummy.updateMatrix();
        bandsRef.current.setMatrixAt(index, dummy.matrix);
        // Two-tone city: cyan glass with occasional magenta signage.
        color.set(band.warm ? '#ff2d95' : '#25f4ff');
        bandsRef.current.setColorAt(index, color);
      });
      bandsRef.current.instanceMatrix.needsUpdate = true;
      if (bandsRef.current.instanceColor) bandsRef.current.instanceColor.needsUpdate = true;
    }
  }, [layout, bands]);

  return (
    <group>
      <instancedMesh ref={towersRef} args={[undefined, undefined, layout.length]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#0a0c16" roughness={0.55} metalness={0.7} />
      </instancedMesh>

      <instancedMesh ref={bandsRef} args={[undefined, undefined, bands.length]}>
        <boxGeometry args={[1, 1, 1]} />
        {/* toneMapped off keeps the emissive above 1.0 so bloom has something
            to actually bloom; tone mapping would clamp it to white first. */}
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
};

/** Wet asphalt. Reflective on high tiers, plain and cheap below. */
const Ground = () => {
  const quality = useQuality();

  if (!quality.reflections) {
    return (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#05060d" roughness={0.4} metalness={0.6} />
      </mesh>
    );
  }

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <planeGeometry args={[400, 400]} />
      <MeshReflectorMaterial
        // Resolution is the dominant cost here — it renders the scene again
        // into an offscreen target every frame.
        resolution={quality.tier === 'ultra' ? 1024 : 512}
        mixBlur={1.1}
        mixStrength={28}
        roughness={0.85}
        depthScale={1.2}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#05060d"
        metalness={0.7}
        mirror={0.55}
      />
    </mesh>
  );
};

/**
 * Cursor-driven lighting rig.
 *
 * Reads the shared pointer ref inside useFrame rather than subscribing to
 * state, so moving the mouse never triggers a React render — it just moves a
 * light. Colour lerps between the theme's two neons based on horizontal
 * position, which makes the whole skyline shift hue as you sweep across.
 */
const Rig = () => {
  const spotRef = useRef();
  const fillRef = useRef();
  const { camera } = useThree();
  const quality = useQuality();
  const colorA = useMemo(() => new THREE.Color('#25f4ff'), []);
  const colorB = useMemo(() => new THREE.Color('#ff2d95'), []);
  const scratch = useMemo(() => new THREE.Color(), []);
  const hasPointer = useRef(false);

  useFrame((state, delta) => {
    const speed = quality.animationSpeed;
    const t = state.clock.elapsedTime * speed;
    const pointer = getPointer();
    if (pointer.moved) hasPointer.current = true;

    // Fall back to a slow orbit when nothing has ever moved the pointer —
    // touch devices would otherwise get a static, unlit city.
    const px = hasPointer.current ? pointer.x : Math.sin(t * 0.25);
    const py = hasPointer.current ? pointer.y : Math.cos(t * 0.2) * 0.5;

    if (spotRef.current) {
      spotRef.current.position.x += (px * 45 - spotRef.current.position.x) * Math.min(1, delta * 3);
      spotRef.current.position.z += (-py * 35 - spotRef.current.position.z) * Math.min(1, delta * 3);
      scratch.copy(colorA).lerp(colorB, (px + 1) / 2);
      spotRef.current.color.copy(scratch);
    }

    if (fillRef.current) {
      scratch.copy(colorB).lerp(colorA, (px + 1) / 2);
      fillRef.current.color.copy(scratch);
    }

    // Gentle camera drift — enough to feel alive, never enough to fight the
    // reader for attention while they are on a text-heavy page.
    camera.position.x += (px * 4 - camera.position.x) * Math.min(1, delta * 0.7);
    camera.position.y += (14 + py * 2 - camera.position.y) * Math.min(1, delta * 0.7);
    camera.lookAt(0, 4, 0);
  });

  return (
    <>
      <ambientLight intensity={0.12} color="#3a4a8c" />
      <spotLight
        ref={spotRef}
        position={[0, 60, 0]}
        angle={0.7}
        penumbra={1}
        intensity={quality.tier === 'low' ? 900 : 1800}
        distance={220}
        castShadow={quality.shadows}
        shadow-mapSize={[quality.shadowMapSize || 512, quality.shadowMapSize || 512]}
        shadow-bias={-0.0005}
      />
      <pointLight ref={fillRef} position={[0, 8, 30]} intensity={220} distance={120} />
      {/* Rim light picks the towers out of the fog at the horizon. */}
      <directionalLight position={[-30, 25, -40]} intensity={0.5} color="#7c3aed" />
    </>
  );
};

/** Volumetric-ish haze: a few large additive planes drifting through the city. */
const Haze = ({ count }) => {
  const groupRef = useRef();
  const quality = useQuality();

  const planes = useMemo(() => {
    const random = mulberry32(4242);
    return Array.from({ length: count }, () => ({
      position: [(random() - 0.5) * 90, 2 + random() * 16, (random() - 0.5) * 90],
      scale: 20 + random() * 40,
      speed: 0.4 + random() * 0.8,
      opacity: 0.03 + random() * 0.05,
    }));
  }, [count]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime * quality.animationSpeed;
    groupRef.current.children.forEach((child, index) => {
      const plane = planes[index];
      child.position.x = plane.position[0] + Math.sin(t * plane.speed * 0.1) * 12;
      child.rotation.z = t * 0.02 * plane.speed;
    });
  });

  if (count === 0) return null;

  return (
    <group ref={groupRef}>
      {planes.map((plane, index) => (
        <mesh key={index} position={plane.position} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[plane.scale, plane.scale]} />
          <meshBasicMaterial
            color="#25f4ff"
            transparent
            opacity={plane.opacity}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
};

const CityScene = ({ overdrive = false }) => {
  const quality = useQuality();

  const towerCount = Math.max(
    40,
    Math.round(TOWER_BASE_COUNT * Math.min(1.2, quality.geometryDetail) * (overdrive ? 1.25 : 1))
  );
  const hazeCount = quality.ambientEffects ? Math.round(6 * quality.particles) : 0;

  return (
    <>
      {/* Fog does the heavy lifting for depth and hides the skyline edge, which
          is far cheaper than extending the grid far enough to run off-screen. */}
      <fog attach="fog" args={[overdrive ? '#170026' : '#04050c', 25, 150]} />
      <color attach="background" args={[overdrive ? '#170026' : '#04050c']} />
      <Rig />
      <Ground />
      <Towers count={towerCount} detail={quality.geometryDetail} />
      <Haze count={hazeCount} />
    </>
  );
};

export default CityScene;
