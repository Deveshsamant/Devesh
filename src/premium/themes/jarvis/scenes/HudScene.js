import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useQuality } from '../../../context/PremiumContext';
import { getPointer } from '../../../engine/usePointer';

/**
 * The reactor core.
 *
 * Concentric gyroscope rings on different axes, a pulsing core, a slow radar
 * sweep, and a field of tracked "contacts". Everything is wireframe or additive
 * — this HUD is drawn light, never shaded, which is what separates it visually
 * from the solid geometry of the Lobby and Vision Pro themes.
 */

const Rings = () => {
  const groupRef = useRef();
  const ringRefs = useRef([]);
  const quality = useQuality();

  const rings = useMemo(
    () => [
      { radius: 2.1, tube: 0.012, axis: [1, 0.2, 0], speed: 0.42, color: '#4fd7ff' },
      { radius: 2.7, tube: 0.009, axis: [0.3, 1, 0.1], speed: -0.28, color: '#4fd7ff' },
      { radius: 3.35, tube: 0.014, axis: [0.6, 0.4, 1], speed: 0.19, color: '#ffb545' },
      { radius: 4.1, tube: 0.007, axis: [1, 0.8, 0.3], speed: -0.13, color: '#4fd7ff' },
    ],
    []
  );

  const segments = Math.max(32, Math.round(96 * quality.geometryDetail));

  useFrame((state, delta) => {
    const speed = quality.animationSpeed;
    const pointer = getPointer();

    ringRefs.current.forEach((ring, index) => {
      if (!ring) return;
      const config = rings[index];
      ring.rotation.x += delta * config.speed * speed * config.axis[0];
      ring.rotation.y += delta * config.speed * speed * config.axis[1];
      ring.rotation.z += delta * config.speed * speed * config.axis[2];
    });

    // The whole assembly banks toward the cursor — the HUD tracking your gaze.
    if (groupRef.current) {
      const ease = Math.min(1, delta * 2.4);
      groupRef.current.rotation.y += (pointer.x * 0.34 - groupRef.current.rotation.y) * ease;
      groupRef.current.rotation.x += (-pointer.y * 0.26 - groupRef.current.rotation.x) * ease;
    }
  });

  return (
    <group ref={groupRef}>
      {rings.map((ring, index) => (
        <mesh
          key={index}
          ref={(el) => {
            ringRefs.current[index] = el;
          }}
        >
          <torusGeometry args={[ring.radius, ring.tube, 6, segments]} />
          <meshBasicMaterial color={ring.color} toneMapped={false} transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  );
};

/** Pulsing core with a wireframe shell. */
const Core = () => {
  const coreRef = useRef();
  const shellRef = useRef();
  const quality = useQuality();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime * quality.animationSpeed;
    if (coreRef.current) {
      const pulse = 1 + Math.sin(t * 2.1) * 0.06;
      coreRef.current.scale.setScalar(pulse);
    }
    if (shellRef.current) {
      shellRef.current.rotation.y += delta * 0.22 * quality.animationSpeed;
      shellRef.current.rotation.x += delta * 0.11 * quality.animationSpeed;
    }
  });

  const detail = quality.tier === 'low' ? 0 : 1;

  return (
    <group>
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.85, 24, 24]} />
        <meshBasicMaterial color="#bff2ff" toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0, 0]} intensity={90} distance={28} color="#4fd7ff" />
      <mesh ref={shellRef}>
        <icosahedronGeometry args={[1.5, detail]} />
        <meshBasicMaterial color="#4fd7ff" wireframe transparent opacity={0.4} toneMapped={false} />
      </mesh>
    </group>
  );
};

/**
 * Radar sweep — a rotating half-disc with a gradient alpha.
 *
 * Built with vertex colours rather than a texture so it costs no image
 * download and no sampler.
 */
const Sweep = () => {
  const meshRef = useRef();
  const quality = useQuality();

  const geometry = useMemo(() => {
    const geo = new THREE.CircleGeometry(4.6, 48, 0, Math.PI * 0.42);
    const position = geo.attributes.position;
    const count = position.count;
    const alphas = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      const angle = Math.atan2(position.getY(i), position.getX(i));
      // Brightest at the leading edge, fading around the arc.
      const t = 1 - angle / (Math.PI * 0.42);
      alphas[i] = Math.max(0, t) * 0.32;
    }

    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    return geo;
  }, []);

  const uniforms = useMemo(() => ({ uColor: { value: new THREE.Color('#4fd7ff') } }), []);

  React.useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.z += delta * 0.7 * quality.animationSpeed;
  });

  return (
    <mesh ref={meshRef} geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.6, 0]}>
      {/* A single custom attribute plus a uniform colour — no vertex-colour
          plumbing, no texture, nothing to download. */}
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
        uniforms={uniforms}
        vertexShader={`
          attribute float aAlpha;
          varying float vAlpha;
          void main() {
            vAlpha = aAlpha;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform vec3 uColor;
          varying float vAlpha;
          void main() {
            gl_FragColor = vec4(uColor, vAlpha);
          }
        `}
      />
    </mesh>
  );
};

/** Tracked contacts: small squares that drift and blink, like radar returns. */
const Contacts = ({ count }) => {
  const meshRef = useRef();
  const quality = useQuality();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const contacts = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        angle: Math.random() * Math.PI * 2,
        radius: 5 + Math.random() * 9,
        height: (Math.random() - 0.5) * 8,
        speed: (0.04 + Math.random() * 0.12) * (Math.random() > 0.5 ? 1 : -1),
        phase: Math.random() * Math.PI * 2,
      })),
    [count]
  );

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime * quality.animationSpeed;

    contacts.forEach((contact, index) => {
      const angle = contact.angle + t * contact.speed;
      dummy.position.set(
        Math.cos(angle) * contact.radius,
        contact.height + Math.sin(t * 0.3 + contact.phase) * 0.5,
        Math.sin(angle) * contact.radius
      );
      // Blink: scale to zero periodically so returns appear to acquire and drop.
      const blink = Math.max(0, Math.sin(t * 1.6 + contact.phase));
      dummy.scale.setScalar(0.03 + blink * 0.05);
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
        color="#ffb545"
        toneMapped={false}
        transparent
        opacity={0.9}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
};

/** Ground reference grid — the HUD's spatial anchor. */
const Grid = () => <gridHelper args={[60, 60, '#1d5f7a', '#123747']} position={[0, -4.2, 0]} />;

const HudScene = () => {
  const quality = useQuality();
  const contactCount = Math.round(
    (quality.tier === 'low' ? 14 : quality.tier === 'medium' ? 30 : 56) * quality.particles
  );

  return (
    <>
      <color attach="background" args={['#02060c']} />
      <fog attach="fog" args={['#02060c', 12, 40]} />
      <ambientLight intensity={0.4} color="#4fd7ff" />

      <Core />
      <Rings />
      {quality.ambientEffects && <Sweep />}
      <Contacts count={contactCount} />
      {quality.tier !== 'low' && <Grid />}
    </>
  );
};

export default HudScene;
