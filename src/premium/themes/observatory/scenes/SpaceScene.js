import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useQuality } from '../../../context/PremiumContext';
import { getPointer } from '../../../engine/usePointer';

/**
 * The observatory sky.
 *
 * Three layers, each chosen so the cost stays on the GPU:
 *
 *  - Starfield: one THREE.Points with a custom shader. Twinkle and the
 *    cursor-repulsion are computed per-vertex on the GPU; the CPU only updates
 *    two uniforms per frame. A 12,000-star field costs one draw call.
 *  - Nebula: three large additive planes with a cheap fbm-ish fragment shader.
 *    Real volumetrics would cost a raymarch per pixel for very little gain at
 *    this scale.
 *  - Planets: the portfolio's sections, orbiting a common centre.
 */

const starVertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uSize;
  uniform float uSpeed;

  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aTint;

  varying float vTwinkle;
  varying vec3 vTint;

  void main() {
    vec3 pos = position;

    // Stars lean away from the cursor, more strongly the nearer they are to
    // the camera — parallax that reads as depth rather than a flat shift.
    float depth = clamp((60.0 - abs(pos.z)) / 60.0, 0.0, 1.0);
    pos.x += uPointer.x * 6.0 * depth;
    pos.y += uPointer.y * 6.0 * depth;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Twinkle: offset per star by aPhase so they never pulse in lockstep.
    vTwinkle = 0.55 + 0.45 * sin(uTime * uSpeed * 1.6 + aPhase);
    vTint = aTint;

    // Perspective-correct point size, clamped so near stars do not become
    // fullscreen quads on a tall viewport.
    gl_PointSize = clamp(uSize * aScale * (18.0 / -mvPosition.z), 1.0, 14.0);
  }
`;

const starFragment = /* glsl */ `
  varying float vTwinkle;
  varying vec3 vTint;

  void main() {
    // Round the square point sprite into a soft disc with a bright core.
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.0, d);
    float glow = pow(core, 3.0);

    gl_FragColor = vec4(vTint * (glow + 0.35), core * vTwinkle);
  }
`;

const Starfield = ({ count }) => {
  const pointsRef = useRef();
  const materialRef = useRef();
  const quality = useQuality();
  const smoothed = useRef({ x: 0, y: 0 });

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const tints = new Float32Array(count * 3);

    // Real star colours cluster around blue-white and amber; a little variety
    // reads as a sky, full-spectrum randomness reads as confetti.
    const palette = [
      new THREE.Color('#cfe4ff'),
      new THREE.Color('#ffffff'),
      new THREE.Color('#ffd9a8'),
      new THREE.Color('#a9c7ff'),
      new THREE.Color('#ffe9c7'),
    ];

    for (let i = 0; i < count; i += 1) {
      // Distribute in a shell rather than a cube so density looks even from
      // the camera at the centre.
      const radius = 28 + Math.random() * 55;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.6;
      positions[i * 3 + 2] = radius * Math.cos(phi);

      scales[i] = 0.35 + Math.random() * Math.random() * 1.8;
      phases[i] = Math.random() * Math.PI * 2;

      const tint = palette[(Math.random() * palette.length) | 0];
      tints[i * 3] = tint.r;
      tints[i * 3 + 1] = tint.g;
      tints[i * 3 + 2] = tint.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aTint', new THREE.BufferAttribute(tints, 3));
    return geo;
  }, [count]);

  // Geometry holds GPU buffers; React will not free them for us.
  React.useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uSize: { value: 9 },
      uSpeed: { value: 1 },
    }),
    []
  );

  useFrame((state, delta) => {
    if (!materialRef.current) return;
    const pointer = getPointer();

    smoothed.current.x += (pointer.x - smoothed.current.x) * Math.min(1, delta * 2.2);
    smoothed.current.y += (pointer.y - smoothed.current.y) * Math.min(1, delta * 2.2);

    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uSpeed.value = quality.animationSpeed;
    uniforms.uPointer.value.set(smoothed.current.x, smoothed.current.y);

    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.008 * quality.animationSpeed;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={starVertex}
        fragmentShader={starFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

const nebulaFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  varying vec2 vUv;

  // Cheap value noise — three octaves is plenty once it is blurred by
  // additive blending and stretched across a 90-unit plane.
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

  float fbm(vec2 p) {
    float total = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 3; i++) {
      total += noise(p) * amp;
      p *= 2.0;
      amp *= 0.5;
    }
    return total;
  }

  void main() {
    vec2 uv = vUv * 3.0;
    float n = fbm(uv + vec2(uTime * 0.02, uTime * 0.013));
    n = fbm(uv + n * 1.4);

    // Fade to nothing at the plane edges so the quad never shows its seams.
    float edge = smoothstep(0.0, 0.42, vUv.x) * smoothstep(1.0, 0.58, vUv.x)
               * smoothstep(0.0, 0.42, vUv.y) * smoothstep(1.0, 0.58, vUv.y);

    vec3 color = mix(uColorA, uColorB, n);
    gl_FragColor = vec4(color, n * n * edge * uOpacity);
  }
`;

const nebulaVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const NebulaPlane = ({ position, rotation, scale, colorA, colorB, opacity }) => {
  const materialRef = useRef();
  const quality = useQuality();

  const uniforms = useMemo(
    () => ({
      uTime: { value: Math.random() * 100 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uOpacity: { value: opacity },
    }),
    [colorA, colorB, opacity]
  );

  useFrame((_, delta) => {
    uniforms.uTime.value += delta * quality.animationSpeed;
  });

  return (
    <mesh position={position} rotation={rotation} scale={scale}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={nebulaVertex}
        fragmentShader={nebulaFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

/** A section, rendered as a world. Tilt and ring are per-planet identity. */
const Planet = ({ config, index }) => {
  const groupRef = useRef();
  const meshRef = useRef();
  const quality = useQuality();

  useFrame((state) => {
    const t = state.clock.elapsedTime * quality.animationSpeed;
    if (groupRef.current) {
      const angle = config.phase + t * config.speed;
      groupRef.current.position.set(
        Math.cos(angle) * config.orbit,
        Math.sin(angle * 0.6) * config.orbit * 0.16,
        Math.sin(angle) * config.orbit
      );
    }
    if (meshRef.current) meshRef.current.rotation.y = t * 0.25 + index;
  });

  const segments = Math.max(12, Math.round(32 * quality.geometryDetail));

  return (
    <group ref={groupRef}>
      <mesh ref={meshRef} castShadow={quality.shadows}>
        <sphereGeometry args={[config.radius, segments, segments]} />
        <meshStandardMaterial
          color={config.color}
          roughness={0.75}
          metalness={0.1}
          emissive={config.color}
          emissiveIntensity={0.18}
        />
      </mesh>

      {config.ring && (
        <mesh rotation={[Math.PI / 2.6, 0, 0.4]}>
          <ringGeometry args={[config.radius * 1.5, config.radius * 2.2, segments * 2]} />
          <meshBasicMaterial
            color={config.color}
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
};

/** Meteors: short additive streaks that recycle rather than being recreated. */
const Meteors = ({ count }) => {
  const meshRef = useRef();
  const quality = useQuality();

  const meteors = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        origin: new THREE.Vector3(
          (Math.random() - 0.5) * 90,
          20 + Math.random() * 30,
          (Math.random() - 0.5) * 90
        ),
        speed: 16 + Math.random() * 26,
        life: Math.random() * 6,
        span: 4 + Math.random() * 5,
      })),
    [count]
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const step = delta * quality.animationSpeed;

    meteors.forEach((meteor, index) => {
      meteor.life += step;
      if (meteor.life > meteor.span) {
        meteor.life = 0;
        meteor.origin.set(
          (Math.random() - 0.5) * 90,
          20 + Math.random() * 30,
          (Math.random() - 0.5) * 90
        );
      }

      const progress = meteor.life / meteor.span;
      dummy.position.set(
        meteor.origin.x + progress * meteor.speed,
        meteor.origin.y - progress * meteor.speed * 0.8,
        meteor.origin.z - progress * meteor.speed * 0.3
      );
      dummy.rotation.set(0, 0, -0.7);
      // Fade in and out over the life so streaks never pop.
      const alpha = Math.sin(progress * Math.PI);
      dummy.scale.set(2.4 * alpha, 0.045 * alpha, 1);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (count === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        color="#dfefff"
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
};

/**
 * Accretion disc standing in for a black hole. A real gravitational lens needs
 * a screen-space raymarch; a rotating warped torus sells the same idea for a
 * fraction of the cost and cannot tank a mid-range GPU.
 */
const BlackHole = () => {
  const discRef = useRef();
  const quality = useQuality();

  useFrame((state) => {
    if (discRef.current) {
      discRef.current.rotation.z = state.clock.elapsedTime * 0.18 * quality.animationSpeed;
    }
  });

  const segments = Math.max(24, Math.round(64 * quality.geometryDetail));

  return (
    <group position={[-38, 6, -46]} rotation={[1.15, 0.3, 0]}>
      <mesh>
        <sphereGeometry args={[3.4, 24, 24]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      <mesh ref={discRef}>
        <ringGeometry args={[4, 11, segments]} />
        <meshBasicMaterial
          color="#ffb056"
          transparent
          opacity={0.55}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};

const PLANETS = [
  { id: 'about', radius: 2.4, orbit: 15, speed: 0.09, phase: 0.4, color: '#6ea8fe', ring: false },
  { id: 'projects', radius: 3.4, orbit: 24, speed: 0.062, phase: 2.1, color: '#f0a868', ring: true },
  { id: 'certifications', radius: 1.9, orbit: 32, speed: 0.045, phase: 4.0, color: '#9d8cff', ring: false },
  { id: 'contact', radius: 2.1, orbit: 39, speed: 0.033, phase: 5.4, color: '#5fd0c5', ring: true },
];

const SpaceScene = () => {
  const quality = useQuality();

  const starCount = Math.round(
    (quality.tier === 'low' ? 2200 : quality.tier === 'medium' ? 5000 : 12000) * quality.particles
  );
  const meteorCount = quality.ambientEffects ? Math.round(7 * quality.particles) : 0;

  return (
    <>
      <color attach="background" args={['#03040c']} />
      <ambientLight intensity={0.35} color="#8fa6ff" />
      {/* The system's star, off to one side so planets get a terminator. */}
      <pointLight position={[26, 16, 20]} intensity={900} distance={180} color="#fff2d8" />
      <directionalLight position={[-20, 10, -15]} intensity={0.25} color="#7c6bff" />

      <Starfield count={starCount} />

      {quality.ambientEffects && (
        <>
          <NebulaPlane
            position={[-22, 6, -40]}
            rotation={[0, 0.35, 0.2]}
            scale={[90, 70, 1]}
            colorA="#3b1d6e"
            colorB="#8e3fd4"
            opacity={0.55}
          />
          <NebulaPlane
            position={[30, -8, -52]}
            rotation={[0, -0.4, -0.3]}
            scale={[110, 80, 1]}
            colorA="#123a63"
            colorB="#2c8fb8"
            opacity={0.45}
          />
          {quality.tier !== 'low' && (
            <NebulaPlane
              position={[4, 18, -60]}
              rotation={[0.2, 0, 0.6]}
              scale={[120, 60, 1]}
              colorA="#5c1f3e"
              colorB="#c2557a"
              opacity={0.3}
            />
          )}
        </>
      )}

      {PLANETS.map((planet, index) => (
        <Planet key={planet.id} config={planet} index={index} />
      ))}

      <Meteors count={meteorCount} />
      {quality.tier !== 'low' && <BlackHole />}
    </>
  );
};

export default SpaceScene;
