import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useQuality } from '../../../context/PremiumContext';
import { getPointer } from '../../../engine/usePointer';

/**
 * Underwater.
 *
 * The signature element is caustics — the rippling light pattern the surface
 * casts on everything below. Done properly that needs photon mapping; done
 * cheaply it is layered animated noise, which is what this is: two overlapping
 * sine-warped noise fields sampled in a fragment shader and projected onto a
 * large plane above and below the camera.
 */

const causticFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  // Cheap 2D noise. Caustics are high-frequency and constantly moving, so
  // banding from a low-quality hash is invisible here.
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 uv = vUv * 7.0;

    // Two fields drifting in opposite directions. Where their ridges cross,
    // the light concentrates — that intersection is what reads as a caustic.
    float a = noise(uv + vec2(uTime * 0.14, uTime * 0.09));
    float b = noise(uv * 1.7 - vec2(uTime * 0.11, uTime * 0.17));

    // Ridged noise: fold the field at its midpoint so it forms thin bright
    // lines instead of soft blobs.
    float ridge = 1.0 - abs(a - b) * 2.6;
    ridge = pow(clamp(ridge, 0.0, 1.0), 5.0);

    float edge = smoothstep(0.0, 0.35, vUv.x) * smoothstep(1.0, 0.65, vUv.x)
               * smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.65, vUv.y);

    gl_FragColor = vec4(uColor, ridge * edge * uOpacity);
  }
`;

const causticVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const Caustics = ({ position, rotation, scale, opacity }) => {
  const quality = useQuality();
  const uniforms = useMemo(
    () => ({
      uTime: { value: Math.random() * 40 },
      uColor: { value: new THREE.Color('#9fe8ff') },
      uOpacity: { value: opacity },
    }),
    [opacity]
  );

  useFrame((_, delta) => {
    uniforms.uTime.value += delta * quality.animationSpeed;
  });

  return (
    <mesh position={position} rotation={rotation} scale={scale}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={causticVertex}
        fragmentShader={causticFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

/** Rising bubbles. Recycled, never reallocated. */
const Bubbles = ({ count }) => {
  const meshRef = useRef();
  const quality = useQuality();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const bubbles = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 40,
        y: Math.random() * 30 - 15,
        z: (Math.random() - 0.5) * 30,
        speed: 0.6 + Math.random() * 1.8,
        wobble: 0.2 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        scale: 0.05 + Math.random() * 0.22,
      })),
    [count]
  );

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const step = delta * quality.animationSpeed;
    const t = state.clock.elapsedTime * quality.animationSpeed;

    bubbles.forEach((bubble, index) => {
      bubble.y += bubble.speed * step;
      if (bubble.y > 16) bubble.y = -16;
      // Bubbles spiral as they rise rather than travelling straight up.
      dummy.position.set(
        bubble.x + Math.sin(t * bubble.wobble + bubble.phase) * 0.6,
        bubble.y,
        bubble.z + Math.cos(t * bubble.wobble * 0.8 + bubble.phase) * 0.6
      );
      dummy.scale.setScalar(bubble.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (count === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 8, 8]} />
      {/* Thin rim-lit shell rather than a solid ball — a bubble is mostly
          nothing with a bright edge. */}
      <meshPhysicalMaterial
        color="#cdf3ff"
        roughness={0}
        metalness={0}
        transparent
        opacity={0.32}
        transmission={0.6}
        thickness={0.2}
      />
    </instancedMesh>
  );
};

/**
 * Jellyfish.
 *
 * The bell pulses by scaling non-uniformly — squashing on Y while widening on
 * X/Z, which is how the real animal swims. Tentacles are thin tapered cones
 * that lag the bell's phase.
 */
const Jellyfish = ({ position, tint, scale = 1, phase = 0 }) => {
  const groupRef = useRef();
  const bellRef = useRef();
  const tentacleRefs = useRef([]);
  const quality = useQuality();

  useFrame((state) => {
    const t = state.clock.elapsedTime * quality.animationSpeed + phase;
    const pulse = Math.sin(t * 1.5);

    if (bellRef.current) {
      // Volume-preserving squash: wider when shorter.
      bellRef.current.scale.set(1 + pulse * 0.16, 1 - pulse * 0.2, 1 + pulse * 0.16);
    }

    if (groupRef.current) {
      // Thrust follows the contraction, so it rises on the down-stroke.
      groupRef.current.position.y = position[1] + Math.sin(t * 1.5 - 0.6) * 0.9;
      groupRef.current.rotation.y = t * 0.1;
    }

    tentacleRefs.current.forEach((tentacle, index) => {
      if (!tentacle) return;
      tentacle.rotation.z = Math.sin(t * 1.5 - 0.9 + index * 0.5) * 0.28;
    });
  });

  const segments = Math.max(8, Math.round(18 * quality.geometryDetail));

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh ref={bellRef}>
        <sphereGeometry args={[1, segments, segments, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshPhysicalMaterial
          color={tint}
          emissive={tint}
          emissiveIntensity={0.5}
          roughness={0.25}
          transparent
          opacity={0.55}
          side={THREE.DoubleSide}
          transmission={0.4}
        />
      </mesh>
      <pointLight intensity={4} distance={7} color={tint} />

      {Array.from({ length: 6 }, (_, i) => {
        const angle = (i / 6) * Math.PI * 2;
        return (
          <mesh
            key={i}
            ref={(el) => {
              tentacleRefs.current[i] = el;
            }}
            position={[Math.cos(angle) * 0.5, -1.1, Math.sin(angle) * 0.5]}
          >
            <coneGeometry args={[0.05, 2.2, 4]} />
            <meshBasicMaterial color={tint} transparent opacity={0.4} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Fish schooling on a shared circuit, each offset along the path. */
const School = ({ count, radius, tint, y }) => {
  const meshRef = useRef();
  const quality = useQuality();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const fish = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        offset: (i / count) * Math.PI * 2 + Math.random() * 0.3,
        radius: radius + (Math.random() - 0.5) * 4,
        y: y + (Math.random() - 0.5) * 4,
        speed: 0.22 + Math.random() * 0.08,
        scale: 0.16 + Math.random() * 0.14,
      })),
    [count, radius, y]
  );

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime * quality.animationSpeed;

    fish.forEach((f, index) => {
      const angle = f.offset + t * f.speed;
      const x = Math.cos(angle) * f.radius;
      const z = Math.sin(angle) * f.radius;
      dummy.position.set(x, f.y + Math.sin(t * 2 + index) * 0.25, z);
      // Face along the tangent of the circle.
      dummy.rotation.set(0, -angle + Math.PI / 2, 0);
      dummy.scale.set(f.scale, f.scale, f.scale * 2.4);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (count === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <coneGeometry args={[1, 2, 4]} />
      <meshLambertMaterial color={tint} />
    </instancedMesh>
  );
};

/** Camera sways as if the water is moving it. */
const Rig = () => {
  const quality = useQuality();

  useFrame((state, delta) => {
    const pointer = getPointer();
    const { camera } = state;
    const t = state.clock.elapsedTime * quality.animationSpeed;
    const ease = Math.min(1, delta * 0.9);

    camera.position.x += (pointer.x * 5 + Math.sin(t * 0.25) * 1.2 - camera.position.x) * ease;
    camera.position.y += (2 - pointer.y * 3 + Math.sin(t * 0.19) * 0.7 - camera.position.y) * ease;
    camera.lookAt(0, 0, 0);
    // A slow roll is what sells "suspended in water" more than anything else.
    camera.rotation.z = Math.sin(t * 0.16) * 0.02;
  });

  return null;
};

const OceanScene = () => {
  const quality = useQuality();

  const bubbleCount = Math.round(
    (quality.tier === 'low' ? 50 : quality.tier === 'medium' ? 130 : 280) * quality.particles
  );
  const fishCount = Math.round(
    (quality.tier === 'low' ? 0 : quality.tier === 'medium' ? 18 : 40) * quality.particles
  );

  return (
    <>
      <color attach="background" args={['#01131f']} />
      {/* Dense blue fog is the depth cue that makes it read as water rather
          than a dark room. */}
      <fog attach="fog" args={['#02283d', 12, 52]} />

      <Rig />

      <hemisphereLight args={['#7fd8ff', '#01131f', 1.1]} />
      {/* Sun through the surface, from directly above. */}
      <directionalLight position={[4, 24, 6]} intensity={1.5} color="#bfefff" />

      {quality.ambientEffects && (
        <>
          <Caustics
            position={[0, 14, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[90, 90, 1]}
            opacity={0.85}
          />
          <Caustics
            position={[0, -12, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[80, 80, 1]}
            opacity={0.5}
          />
        </>
      )}

      <Bubbles count={bubbleCount} />

      {quality.tier !== 'low' && (
        <>
          <Jellyfish position={[-11, 2, -9]} tint="#ff9ecf" scale={1.5} />
          <Jellyfish position={[13, -3, -13]} tint="#9db8ff" scale={1.1} phase={2.1} />
          {quality.tier === 'ultra' && (
            <Jellyfish position={[3, 6, -18]} tint="#ffd9a0" scale={0.9} phase={4.2} />
          )}
        </>
      )}

      <School count={fishCount} radius={17} tint="#5fd0c5" y={-2} />
    </>
  );
};

export default OceanScene;
