import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useQuality } from '../../../context/PremiumContext';
import { getPointer } from '../../../engine/usePointer';

/**
 * The realm.
 *
 * Floating islands over a fog sea, a castle keep on the largest one, embers
 * rising from unseen torches, and a dragon flying a slow circuit. Everything is
 * low-poly and flat-shaded on purpose — this is a painted map, not a
 * simulation, and flat shading is both cheaper and more in keeping.
 */

/** Deterministic PRNG so the realm is the same map on every visit. */
const mulberry32 = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/**
 * One floating island: a squat cone for the rock underside, a cylinder cap for
 * the grass. Two meshes rather than a lathe — the silhouette is what reads at
 * this distance, and cones are free.
 */
const Island = ({ config, detail }) => {
  const groupRef = useRef();
  const quality = useQuality();
  const segments = Math.max(5, Math.round(9 * detail));

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime * quality.animationSpeed;
    // Each island bobs on its own phase so the realm never looks rigid.
    groupRef.current.position.y = config.y + Math.sin(t * 0.35 + config.phase) * 0.28;
    groupRef.current.rotation.y = config.rot + Math.sin(t * 0.12 + config.phase) * 0.04;
  });

  return (
    <group ref={groupRef} position={[config.x, config.y, config.z]} rotation={[0, config.rot, 0]}>
      {/* Rock underside */}
      <mesh position={[0, -config.depth / 2, 0]} castShadow={quality.shadows}>
        <coneGeometry args={[config.radius * 0.92, config.depth, segments]} />
        <meshLambertMaterial color="#4a3b2c" flatShading />
      </mesh>
      {/* Grass cap */}
      <mesh receiveShadow castShadow={quality.shadows}>
        <cylinderGeometry args={[config.radius, config.radius * 0.94, 0.32, segments]} />
        <meshLambertMaterial color={config.grass} flatShading />
      </mesh>
    </group>
  );
};

/** The keep — experience section rendered as a castle. */
const Castle = ({ detail }) => {
  const groupRef = useRef();
  const quality = useQuality();
  const segments = Math.max(5, Math.round(8 * detail));

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime * quality.animationSpeed;
    groupRef.current.position.y = 0.4 + Math.sin(t * 0.35 + 1.2) * 0.28;
  });

  const towers = [
    { x: -1.5, z: -1.5, h: 2.6 },
    { x: 1.5, z: -1.5, h: 2.2 },
    { x: -1.5, z: 1.5, h: 2.2 },
    { x: 1.5, z: 1.5, h: 3.1 },
  ];

  return (
    <group ref={groupRef} position={[0, 0.4, 0]}>
      {/* Curtain wall */}
      <mesh position={[0, 0.9, 0]} castShadow={quality.shadows}>
        <boxGeometry args={[3.6, 1.8, 3.6]} />
        <meshLambertMaterial color="#8a8577" flatShading />
      </mesh>

      {towers.map((tower, index) => (
        <group key={index} position={[tower.x, 0, tower.z]}>
          <mesh position={[0, tower.h / 2, 0]} castShadow={quality.shadows}>
            <cylinderGeometry args={[0.42, 0.48, tower.h, segments]} />
            <meshLambertMaterial color="#9a9486" flatShading />
          </mesh>
          {/* Conical roof, emissive at the tip so it catches the bloom pass. */}
          <mesh position={[0, tower.h + 0.42, 0]} castShadow={quality.shadows}>
            <coneGeometry args={[0.6, 0.9, segments]} />
            <meshLambertMaterial color="#7d2b3f" flatShading />
          </mesh>
        </group>
      ))}

      {/* Lit windows */}
      <mesh position={[0, 1.1, 1.81]}>
        <planeGeometry args={[0.24, 0.4]} />
        <meshBasicMaterial color="#ffcf6b" toneMapped={false} />
      </mesh>
      <pointLight position={[0, 1.4, 2.4]} intensity={12} distance={9} color="#ffb347" />
    </group>
  );
};

/**
 * Dragon on a circuit.
 *
 * A head, a tapering body of segments and two wings, all driven from one
 * parametric path. The segments trail the head by an increasing phase offset,
 * which is what produces the serpentine motion without any skinning or bones.
 */
const Dragon = ({ segments: segmentCount }) => {
  const groupRef = useRef();
  const bodyRefs = useRef([]);
  const wingRefs = useRef([]);
  const quality = useQuality();

  const path = useMemo(
    () => (t) =>
      new THREE.Vector3(
        Math.cos(t * 0.28) * 17,
        6.5 + Math.sin(t * 0.44) * 2.4,
        Math.sin(t * 0.28) * 17
      ),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime * quality.animationSpeed;

    bodyRefs.current.forEach((seg, index) => {
      if (!seg) return;
      // Each segment samples the same path a little further back in time.
      const lag = index * 0.13;
      const p = path(t - lag);
      seg.position.copy(p);
      // Point each segment along its own velocity so the body follows the curve.
      const ahead = path(t - lag + 0.05);
      seg.lookAt(ahead);
    });

    // Wings beat off a sine, faster than the body undulates.
    const beat = Math.sin(t * 3.4) * 0.55;
    wingRefs.current.forEach((wing, index) => {
      if (!wing) return;
      wing.rotation.z = index === 0 ? beat : -beat;
    });

    if (groupRef.current && wingRefs.current[0]) {
      const head = bodyRefs.current[0];
      if (head) {
        wingRefs.current.forEach((wing) => wing.position.copy(head.position));
      }
    }
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: segmentCount }, (_, index) => {
        const scale = 1 - (index / segmentCount) * 0.72;
        return (
          <mesh
            key={index}
            ref={(el) => {
              bodyRefs.current[index] = el;
            }}
          >
            <coneGeometry args={[0.34 * scale, 0.95 * scale, 5]} />
            <meshLambertMaterial color={index === 0 ? '#c0392b' : '#8e2f24'} flatShading />
          </mesh>
        );
      })}

      {[0, 1].map((side) => (
        <mesh
          key={side}
          ref={(el) => {
            wingRefs.current[side] = el;
          }}
        >
          <planeGeometry args={[2.6, 1.1]} />
          <meshLambertMaterial
            color="#7d2b3f"
            side={THREE.DoubleSide}
            transparent
            opacity={0.92}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
};

/** Rising embers / motes of magic. */
const Embers = ({ count }) => {
  const meshRef = useRef();
  const quality = useQuality();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const embers = useMemo(() => {
    const random = mulberry32(31337);
    return Array.from({ length: count }, () => ({
      x: (random() - 0.5) * 44,
      y: random() * 16 - 4,
      z: (random() - 0.5) * 44,
      speed: 0.5 + random() * 1.3,
      drift: (random() - 0.5) * 0.6,
      scale: 0.03 + random() * 0.07,
      phase: random() * Math.PI * 2,
    }));
  }, [count]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const step = delta * quality.animationSpeed;
    const t = state.clock.elapsedTime * quality.animationSpeed;

    embers.forEach((ember, index) => {
      ember.y += ember.speed * step;
      if (ember.y > 14) ember.y = -5;
      dummy.position.set(
        ember.x + Math.sin(t * 0.4 + ember.phase) * ember.drift,
        ember.y,
        ember.z + Math.cos(t * 0.3 + ember.phase) * ember.drift
      );
      // Fade in and out over the rise so embers never pop in or out.
      const life = Math.min(1, Math.max(0, (14 - ember.y) / 6));
      dummy.scale.setScalar(ember.scale * life);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (count === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 5, 5]} />
      <meshBasicMaterial
        color="#ffb347"
        toneMapped={false}
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
};

/** Camera drifts with the pointer, like leaning over a map table. */
const Rig = () => {
  const quality = useQuality();

  useFrame((state, delta) => {
    const pointer = getPointer();
    const ease = Math.min(1, delta * 1.1);
    const { camera } = state;
    camera.position.x += (pointer.x * 6 - camera.position.x) * ease;
    camera.position.y += (13 - pointer.y * 3 - camera.position.y) * ease;
    camera.lookAt(0, 2, 0);
    // Keep the roll dead flat — a tilting horizon on a map reads as a mistake.
    camera.rotation.z = 0;
  });

  return null;
};

const RealmScene = () => {
  const quality = useQuality();

  const islands = useMemo(() => {
    const random = mulberry32(90210);
    const items = [{ x: 0, y: 0, z: 0, radius: 5.5, depth: 4.5, rot: 0, phase: 1.2, grass: '#4f7a3a' }];
    const ring = quality.tier === 'low' ? 4 : 7;

    for (let i = 0; i < ring; i += 1) {
      const angle = (i / ring) * Math.PI * 2 + random() * 0.4;
      const distance = 12 + random() * 9;
      items.push({
        x: Math.cos(angle) * distance,
        y: -2 + random() * 5,
        z: Math.sin(angle) * distance,
        radius: 1.8 + random() * 2.4,
        depth: 2 + random() * 2.5,
        rot: random() * Math.PI,
        phase: random() * Math.PI * 2,
        grass: ['#4f7a3a', '#5d8a42', '#3f6630'][Math.floor(random() * 3)],
      });
    }
    return items;
  }, [quality.tier]);

  const emberCount = Math.round(
    (quality.tier === 'low' ? 40 : quality.tier === 'medium' ? 110 : 240) * quality.particles
  );

  return (
    <>
      <color attach="background" args={['#141d2b']} />
      {/* Heavy fog is the theme's signature and it doubles as the draw-distance
          limiter, so nothing beyond the island ring needs to exist. */}
      <fog attach="fog" args={['#1d2942', 18, 62]} />

      <Rig />

      <hemisphereLight args={['#8fb8ff', '#2a1f18', 0.85]} />
      <directionalLight
        position={[12, 18, 8]}
        intensity={1.5}
        color="#ffd9a0"
        castShadow={quality.shadows}
        shadow-mapSize={[quality.shadowMapSize || 512, quality.shadowMapSize || 512]}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
        shadow-bias={-0.0008}
      />

      {islands.map((config, index) => (
        <Island key={index} config={config} detail={quality.geometryDetail} />
      ))}

      <Castle detail={quality.geometryDetail} />

      {quality.tier !== 'low' && <Dragon segments={quality.tier === 'ultra' ? 12 : 8} />}

      <Embers count={emberCount} />
    </>
  );
};

export default RealmScene;
